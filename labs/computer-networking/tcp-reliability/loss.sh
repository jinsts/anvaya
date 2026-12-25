# A client sends 10 segments of 1000 bytes to a server whose firewall drops
# chosen packets: the third segment, the last one, a SYN, or everything.
# One processor for everything, or two could receive neighbouring segments at
# the same time, and their acknowledgements would merge or change places.
cpu=$(sed -n 's/^Cpus_allowed_list:[^0-9]*\([0-9]*\).*/\1/p' /proc/self/status)
taskset -p -c "$cpu" $$ >/dev/null
peer server
ip link add veth0 mtu 1040 type veth peer name veth1 mtu 1040 \
  netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
# One segment per packet, and headers of exactly 40 bytes.
ip link set veth0 up gso_max_segs 1
echo 0 >/proc/sys/net/ipv4/tcp_timestamps
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
in_peer server nft add table ip lose
in_peer server nft add chain ip lose input \
  '{ type filter hook input priority 0; }'
in_peer server node server.mjs &
until in_peer server ss -Hltn | grep -q 8080; do sleep 0.05; done
# lose RULE...: drop the matching packets that reach the server, until heal.
lose() { in_peer server nft add rule ip lose input tcp dport 8080 "$@" drop; }
heal() { in_peer server nft flush chain ip lose input; }

# How long after the segment with these numbers it was sent again.
repeated() {
  tcpdump -Z root -n -tt -r "$1.pcap" 2>/dev/null | awk -v seq="$2," '
    $8 == "seq" && $9 == seq {
      if (first) printf "repeated after %.1f s\n", $1 - first
      first = $1
    }'
}
one_loss() {
  capture_start "$1" veth0 400 --immediate-mode 'tcp port 8080'
  lose ip length '>' 1000 numgen inc mod 1000 == "$2"
  node client.mjs
  heal
  sleep 0.1
  echo "# sent, $1"
  capture_print "$1" | grep 'length 1000' | grep -o 'seq [0-9:]*'
  repeated "$1" "$3"
  echo "# acknowledged, $1"
  capture_print "$1" | grep '^IP 10.0.0.2.*Flags \[\.\]' |
    grep -o '\], ack [0-9]*' | uniq -c | awk '{ print $3, $4, "x" $1 }'
  capture_print "$1" | grep -o 'sack 1 {[0-9:]*}' | tail -n 1
}
one_loss third 2 2001:3001
one_loss last 9 9001:10001

echo '# first SYN lost'
lose 'tcp flags & (syn|ack) == syn' numgen inc mod 1000 == 0
node client.mjs
heal

echo '# nothing arrives'
lose ip length '>' 1000
node client.mjs >client.txt 2>&1 &
client=$!
# The timeout to a tenth of a second, and how often the timer has run out.
timer() {
  ss -tinH 'dport = :8080' | awk 'match($0, / rto:[0-9]+/) {
    rto = substr($0, RSTART + 5, RLENGTH - 5)
    ran_out = match($0, / backoff:[0-9]+/) ? substr($0, RSTART + 9, RLENGTH - 9) : 0
    printf "timeout %.1f s, ran out x%d\n", rto / 1000, ran_out
  }'
}
until timer | grep 'x3$'; do
  timer || true
  sleep 0.05
done | uniq
kill $client

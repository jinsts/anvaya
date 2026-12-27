# A client writes 80,000 bytes to a server whose program does not read. Then
# it reads a little, and then everything, but that window update is lost.
peer server
ip link add veth0 mtu 8040 type veth peer name veth1 mtu 8040 \
  netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
# One segment per packet, and headers of exactly 40 bytes.
ip link set veth0 up gso_max_segs 1
echo 0 >/proc/sys/net/ipv4/tcp_timestamps
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
# Every segment gets its own ACK at once.
in_peer server ip route change 10.0.0.0/24 dev veth1 src 10.0.0.2 quickack 1
# A fixed receive buffer of 64 KiB, instead of one that grows.
in_peer server sh -c 'echo 4096 65536 65536 >/proc/sys/net/ipv4/tcp_rmem'
nft add table ip lose
nft add chain ip lose input '{ type filter hook input priority 0; }'
in_peer server node server.mjs &
until in_peer server ss -Hltn | grep -q 8081; do sleep 0.05; done

queues() {
  ss -tnoH 'dport = :8080' | awk '{
    print "client Send-Q", $3 ($6 ~ /persist/ ? ", waits for a window" : "")
  }'
  in_peer server ss -tnH 'sport = :8080' | awk '{ print "server Recv-Q", $2 }'
}
# acks NAME: the server's ACKs, with the window shifted back to bytes.
acks() {
  capture_print "$1" 'src port 8080' | grep 'Flags \[\.\]' |
    sed 's/.*ack \([0-9]*\), win \([0-9]*\).*/\1 \2/' |
    awk -v shift="$scale" '{ print "ack", $1, "window", $2 * 2 ^ shift }' | uniq
}
capture_start full veth0 400 --immediate-mode 'tcp port 8080'
node client.mjs &
client=$!
until capture_print full 'src port 8080' | grep -q 'win 0,'; do
  sleep 0.05
done
until queues | grep -q waits; do sleep 0.05; done
scale=$(capture_print full | grep 'S\.' |
  sed 's/.*wscale \([0-9]*\).*/\1/')
echo '# the program does not read'
echo "window scale $scale"
acks full
queues

echo '# the program reads a little'
capture_start little veth0 400 --immediate-mode 'src port 8080'
node read.mjs 500
# The next packet from the server is its answer to a probe.
until acks little | grep -q .; do sleep 0.05; done
acks little | cut -d ' ' -f 3-
queues

echo '# the program reads everything, and the update is lost'
nft add rule ip lose input tcp sport 8080 drop
node read.mjs 80000
queues
nft flush chain ip lose input
echo '# after the next probe'
while queues | grep -q waits; do sleep 0.05; done
sleep 0.1
queues
echo '# the program reads the rest'
node read.mjs 80000
queues
kill $client

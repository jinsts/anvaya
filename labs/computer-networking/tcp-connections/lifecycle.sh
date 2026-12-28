# One client (this namespace) and one server: open and close a connection,
# then a handshake that gets no answer, a refusal, an abort, and a client
# that runs out of ports.
peer server
ip link add veth0 type veth peer name veth1 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
in_peer server node server.mjs &
until [ "$(in_peer server ss -Hltn | wc -l)" -eq 4 ]; do sleep 0.05; done

# Both ends' states of the connections to one server port, from ss.
states() {
  client=$(ss -Htan "dport = :$1" | awk '{ print $1 }')
  server=$(in_peer server ss -Htan "sport = :$1" |
    awk '$1 != "LISTEN" { print $1 }')
  echo "client ${client:-none}, server ${server:-none}"
}
# step LABEL PORT: print them once they differ from the last ones.
last=
step() {
  tries=0
  while [ "$(states "$2")" = "$last" ] && [ "$tries" -lt 60 ]; do
    tries=$((tries + 1))
    sleep 0.05
  done
  sleep 0.2
  last=$(states "$2")
  echo "$1: $last"
}

echo '# states'
capture_start life veth0 7 'tcp port 8080'
last=$(states 8080)
echo "before: $last"
node client.mjs 8080 close client.go >client.txt &
step 'connected' 8080
echo go >client.go
step 'client closed' 8080
echo go >server.go
step 'server closed' 8080
wait $!
capture_wait life
echo "time left: $(ss -Htano state time-wait | grep -o 'timewait,[0-9]*sec')"
echo '# packets'
capture_print life

echo '# no answer'
nft add table ip lose
nft add chain ip lose input '{ type filter hook input priority 0; }'
nft add rule ip lose input tcp sport 8082 'tcp flags & (syn|ack) == syn|ack' drop
last=$(states 8082)
node client.mjs 8082 close >client.txt &
unanswered=$!
step 'SYN-ACK lost' 8082
kill $unanswered
nft delete table ip lose

echo '# refused'
capture_start refused veth0 2 'tcp port 9'
node client.mjs 9 close
capture_wait refused
echo "after: $(states 9)"
# The flags only: the reset's numbers answer the SYN's random ones.
capture_print refused | cut -d , -f 1

echo '# aborted'
capture_start aborted veth0 4 'tcp port 8081'
node client.mjs 8081 abort
capture_wait aborted
sleep 0.2
cat server.txt
echo "after: $(states 8081)"
capture_print aborted

# One port for outgoing connections, so a second one needs the first's again.
echo '40000 40000' >/proc/sys/net/ipv4/ip_local_port_range
for order in '8081 close' '8083 follow'; do
  echo "# one port, client: ${order#* }"
  for n in 1 2 3; do node client.mjs $order; done
  sleep 0.2
  port=${order% *}
  echo "TIME-WAIT: client $(ss -Htan state time-wait "dport = :$port" | wc -l)," \
    "server $(in_peer server ss -Htan state time-wait "sport = :$port" | wc -l)"
done

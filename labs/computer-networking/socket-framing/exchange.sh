# exchange.sh ROUNDS COUNT: requests to the relay whose frames are written in
# two parts or in one. The three clients take turns. Then the packets of the
# third request that is written in two parts, with their times in microseconds.
peer server
ip link add veth0 type veth peer name veth1 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
in_peer server node relay.ts 10.0.0.2 8080 &
until in_peer server ss -Hltn | grep -q 8080; do sleep 0.05; done
for round in $(seq "$1"); do
  for mode in two nodelay one; do node exchange.mjs $mode "$2"; done
done
capture_start third veth0 100 --immediate-mode 'tcp port 8080'
node exchange.mjs two 3 >last.txt
sleep 0.2
echo '# packets'
tcpdump -Z root -n -tt -r third.pcap 2>last.err | awk '
  /length [1-9]/ && /> 10.0.0.2.8080/ && ++sent == 5 { start = $1 }
  start && !done { printf "%d %s %d\n", ($1 - start) * 1e6 + 0.5,
    (/> 10.0.0.2.8080/ ? "client" : "server"), bytes($0) }
  start && /10.0.0.2.8080 >/ && bytes($0) > 0 { done = 1 }
  function bytes(line) { sub(/.*length /, "", line); return line + 0 }'

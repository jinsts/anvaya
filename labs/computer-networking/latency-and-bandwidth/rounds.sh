# Two GET requests over one new connection between two network namespaces,
# recorded to count the client's round trips before each response, then
# the congestion window ss reports on a new, idle connection.
peer server
ip link add veth0 address 02:00:00:00:00:01 type veth peer name veth1 \
  address 02:00:00:00:00:02 netns "$(peer_pid server)"
ip addr add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip addr add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
ip neigh add 10.0.0.2 lladdr 02:00:00:00:00:02 dev veth0
in_peer server ip neigh add 10.0.0.1 lladdr 02:00:00:00:00:01 dev veth1
in_peer server node server.mjs 1000 &
while ! in_peer server ss -ltn | grep -q 10.0.0.2:8080; do sleep 0.1; done
capture_start rounds veth0 12 'tcp port 8080'
node client.mjs
capture_wait rounds
echo '# capture'
capture_print rounds
node hold.mjs &
sleep 0.3
echo '# new connection, before any data'
ss -tin dst 10.0.0.2 | grep -o 'cwnd:[0-9]*'
wait $!

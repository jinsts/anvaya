# One host's first two datagrams to a new neighbour: the ARP request and
# reply before the first, none before the second, and both hosts'
# neighbour tables. The client is this namespace, the server a peer, joined
# by a veth pair.
peer server
ip link add veth0 address 02:00:00:00:00:01 type veth peer name veth1 \
  address 02:00:00:00:00:02 netns "$(peer_pid server)"
ip addr add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip addr add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
echo '# client neighbours before'
ip neigh show dev veth0
capture_start resolve veth0 4 'arp or udp port 4000'
node udp.mjs 10.0.0.2
node udp.mjs 10.0.0.2
capture_wait resolve
echo '# capture'
capture_print resolve -e
echo '# client neighbours after'
ip neigh show dev veth0
echo '# server neighbours after'
in_peer server ip neigh show dev veth1

# Hosts a, b and c, each in its own namespace with an eth0 whose other end
# is a port (pa, pb, pc) of the bridge br0 in this namespace; b echoes UDP.
ip link add br0 type bridge
ip link set br0 up
n=1
for h in a b c; do
  peer $h
  ip link add p$h type veth peer name eth0 netns "$(peer_pid $h)"
  ip link set p$h master br0
  ip link set p$h up
  in_peer $h ip link set eth0 address 02:00:00:00:00:0$n
  in_peer $h ip addr add 10.0.0.$n/24 dev eth0
  in_peer $h ip link set eth0 up
  n=$((n + 1))
done
# a and b know each other's link addresses, so no ARP broadcast comes first.
in_peer a ip neigh add 10.0.0.2 lladdr 02:00:00:00:00:02 dev eth0 nud permanent
in_peer b ip neigh add 10.0.0.1 lladdr 02:00:00:00:00:01 dev eth0 nud permanent
in_peer b node echo.mjs 5 &
until in_peer b ss -Huln | grep -q ':4000 '; do sleep 0.05; done

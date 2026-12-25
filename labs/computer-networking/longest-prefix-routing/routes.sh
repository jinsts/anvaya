# A client and a server two routers apart, each host in its own network
# namespace: the client's routing table, the route the kernel picks for five
# destinations, a tie, a missing route, and probes whose TTL runs out one
# router further each time.
peer r1
peer r2
peer server
join() { # join NAMESPACE INTERFACE ADDRESS
  in_peer "$1" ip address add "$3" dev "$2"
  in_peer "$1" ip link set "$2" up
}
ip link add eth0 address 02:00:00:00:00:01 type veth \
  peer name eth0 netns "$(peer_pid r1)"
in_peer r1 ip link add eth1 type veth peer name eth0 netns "$(peer_pid r2)"
in_peer r2 ip link add eth1 type veth peer name eth0 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev eth0
ip link set eth0 up
join r1 eth0 10.0.0.254/24
join r1 eth1 192.0.2.1/30
join r2 eth0 192.0.2.2/30
join r2 eth1 203.0.113.1/24
join server eth0 203.0.113.80/24
for router in r1 r2; do
  in_peer "$router" sh -c 'echo 1 >/proc/sys/net/ipv4/ip_forward'
done
in_peer r1 ip route add default via 192.0.2.2
in_peer r2 ip route add default via 192.0.2.1
in_peer server ip route add default via 203.0.113.1

ip route add default via 10.0.0.254
ip route add 10.20.0.0/16 via 10.0.0.253
ip route add 10.20.64.0/18 via 10.0.0.252
ip route add 10.20.64.10/32 via 10.0.0.254
echo '# ip route show'
ip route show
echo '# ip route get'
for destination in 10.0.0.2 10.20.5.9 10.20.70.1 10.20.64.10 203.0.113.80; do
  ip route get "$destination" | grep -v cache
done
echo '# metrics'
ip route add default via 10.0.0.253 metric 50
ip route add default via 10.0.0.252 metric 100
ip route del default via 10.0.0.254
ip route get 203.0.113.80 | grep -v cache
echo '# no route'
ip route del default via 10.0.0.253
ip route del default via 10.0.0.252
ip route get 203.0.113.80 2>&1 || :
ip route add default via 10.0.0.254

# TTLs 1, 2 and 3 to a closed port on the server, then the default TTL to an
# address no machine has, which the routers send back and forth.
capture_start probes eth0 8 'udp or icmp'
node probe.mjs 203.0.113.80 1 2 3
node probe.mjs 198.51.100.9 64
capture_wait probes
echo '# probes'
# One line per packet, its TTL first, without the datagram each report quotes.
capture_print probes -v |
  awk '/^IP/ { match($0, /ttl [0-9]+/); ttl = substr($0, RSTART, RLENGTH) }
    /^    / && ttl { sub(/^ +/, ""); print ttl ": " $0; ttl = "" }'

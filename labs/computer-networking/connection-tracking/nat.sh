# Two clients behind a NAT router and a server outside it. The router is this
# namespace; the others are peers.
peer client1
peer client2
peer server
ip link add lan type bridge
ip link set lan address 02:00:00:00:00:fe
for n in 1 2; do
  ip link add "port$n" type veth peer name eth0 netns "$(peer_pid client$n)"
  ip link set "port$n" master lan up
  in_peer client$n ip address add 10.0.0.$n/24 dev eth0
  in_peer client$n ip link set eth0 up
  in_peer client$n ip route add default via 10.0.0.254
done
ip address add 10.0.0.254/24 dev lan
ip link set lan up
ip link add wan type veth peer name eth0 netns "$(peer_pid server)"
ip address add 203.0.113.1/24 dev wan
ip link set wan up
in_peer server ip address add 203.0.113.80/24 dev eth0
in_peer server ip link set eth0 up
echo 1 >/proc/sys/net/ipv4/ip_forward
nft -f router.nft
in_peer server node server.mjs 3000 &
until [ "$(in_peer server ss -Hltn | wc -l)" -eq 2 ]; do sleep 0.05; done

# Both clients connect from the same source port to the same server port.
syn='tcp[tcpflags] & tcp-syn != 0'
capture_start inside lan 4 "$syn"
capture_start outside wan 4 "$syn"
echo '# what the server saw'
for n in 1 2; do
  in_peer client$n curl -s --local-port 40000 http://203.0.113.80/
done
capture_wait inside
capture_wait outside
echo '# inside'
capture_print inside
echo '# outside'
capture_print outside
echo '# tracked connections'
grep sport=40000 /proc/net/nf_conntrack | sort -k 7

echo '# a connection from outside'
in_peer server curl -s --max-time 0.5 http://203.0.113.1:40000/ ||
  echo "curl exit $?: timed out"
echo "dropped at the router: $(nft list chain ip filter input | grep -o 'packets [0-9]*')"

cd /proc/sys/net/netfilter
echo '# default timeouts'
for name in tcp_timeout_established udp_timeout udp_timeout_stream; do
  echo "$name $(cat nf_conntrack_$name)"
done
# An idle connection, with the timeout cut from five days to two seconds.
echo 2 >nf_conntrack_tcp_timeout_established
cd "$OLDPWD"
capture_start idle wan 9 'tcp port 5432'
echo '# idle connection'
in_peer client1 node listen.mjs 4500 &
listener=$!
entries() { grep -c dport=5432 /proc/net/nf_conntrack || :; }
sleep 1
echo "entries after 1 s: $(entries)"
sleep 1.7
echo "entries after 2.7 s: $(entries)"
wait $listener
capture_wait idle
echo '# idle connection outside'
capture_print idle

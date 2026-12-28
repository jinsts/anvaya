# One SYN on both sides of a router, as bytes with its Ethernet header: the
# client (this namespace, 10.0.1.2) reaches the server of link.sh, 10.0.0.2,
# through a third namespace that forwards IP packets between two veth pairs.
peer router
peer server
ip link add veth0 address 02:00:00:00:00:01 type veth peer name left \
  address 02:00:00:00:00:03 netns "$(peer_pid router)"
in_peer router ip link add right address 02:00:00:00:00:04 type veth \
  peer name veth1 address 02:00:00:00:00:02 netns "$(peer_pid server)"
ip address add 10.0.1.2/24 dev veth0
ip link set veth0 up
in_peer router ip address add 10.0.1.1/24 dev left
in_peer router ip link set left up
in_peer router ip address add 10.0.0.1/24 dev right
in_peer router ip link set right up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
ip route add default via 10.0.1.1
in_peer server ip route add default via 10.0.0.1
in_peer router sh -c 'echo 1 >/proc/sys/net/ipv4/ip_forward'
in_peer server node server.mjs &
anvaya_tries=0
until in_peer server ss -Htln | grep -q ':443 '; do
  anvaya_tries=$((anvaya_tries + 1))
  if [ "$anvaya_tries" -gt 200 ]; then
    echo 'the server never listened on 443' >&2
    exit 1
  fi
  sleep 0.05
done

capture_start before veth0 1 'src host 10.0.1.2 and tcp[tcpflags] == tcp-syn'
in_peer server timeout 10 tcpdump -Z root -p -U -n -i veth1 -c 1 -w after.pcap \
  'src host 10.0.1.2 and tcp[tcpflags] == tcp-syn' 2>after.err &
after=$!
anvaya_tries=0
until grep -q 'listening on' after.err; do
  anvaya_tries=$((anvaya_tries + 1))
  if [ "$anvaya_tries" -gt 200 ]; then
    cat after.err >&2
    exit 1
  fi
  sleep 0.05
done
node client.mjs
capture_wait before
wait $after
echo '# before the router'
capture_print before -xx
echo '# after the router'
capture_print after -xx

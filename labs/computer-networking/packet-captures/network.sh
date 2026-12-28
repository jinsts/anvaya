# A client (this namespace, 10.0.1.2), a router and a server (10.0.0.2).
peer router
peer server
ip link add veth0 type veth peer name left netns "$(peer_pid router)"
in_peer router ip link add right type veth \
  peer name veth1 netns "$(peer_pid server)"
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
# No timestamps in the TCP headers, so that the lines stay short.
echo 0 >/proc/sys/net/ipv4/tcp_timestamps
# A certificate that only this script trusts, made for this run.
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout key.pem -out cert.pem -days 1 -subj '/CN=shop.test' \
  -addext 'subjectAltName=DNS:shop.test' 2>/dev/null
in_peer server node server.mjs &
until [ "$(in_peer server ss -Hltn | wc -l)" -ge "${LISTENERS:-4}" ]; do sleep 0.05; done

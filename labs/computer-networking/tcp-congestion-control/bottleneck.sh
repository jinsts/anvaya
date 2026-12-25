# One long transfer at a time from a client through a router to a server. The
# router's second link takes 10 Mbit/s and has a queue of limited size, so
# packets are lost when it overflows. Arguments: seconds per transfer, rounds.
seconds=$1
rounds=$2
peer router
peer server
ip link add eth0 mtu 1040 type veth peer name eth0 mtu 1040 \
  netns "$(peer_pid router)"
in_peer router ip link add eth1 mtu 1040 type veth peer name eth0 mtu 1040 \
  netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev eth0
# One segment per packet, and headers of exactly 40 bytes.
ip link set eth0 up gso_max_segs 1
echo 0 >/proc/sys/net/ipv4/tcp_timestamps
# No transfer starts with what the one before it learned.
echo 1 >/proc/sys/net/ipv4/tcp_no_metrics_save
in_peer router ip address add 10.0.0.254/24 dev eth0
in_peer router ip link set eth0 up
in_peer router ip address add 10.0.1.254/24 dev eth1
in_peer router ip link set eth1 up
in_peer router sh -c 'echo 1 >/proc/sys/net/ipv4/ip_forward'
in_peer server ip address add 10.0.1.2/24 dev eth0
in_peer server ip link set eth0 up
in_peer server ip route add default via 10.0.1.254
in_peer server node server.mjs &
until in_peer server ss -Hltn | grep -q 8080; do sleep 0.05; done

flow() { # flow ALGORITHM BYTES: a transfer through a queue of so many bytes
  grep -qw "$1" /proc/sys/net/ipv4/tcp_available_congestion_control || return 0
  in_peer router tc qdisc add dev eth1 root tbf \
    rate 10mbit burst 2000 limit "$2"
  ip route replace default via 10.0.0.254 congctl "$1"
  echo "# $1 $2"
  node client.mjs "$seconds" "$1"
  # The next transfer must not share the link with the rest of this one.
  until ! ss -Htan | grep -q 8080; do sleep 0.05; done
  in_peer router tc -s qdisc show dev eth1 | grep -o 'dropped [0-9]*'
  in_peer router tc qdisc del dev eth1 root
}
for round in $(seq "$rounds"); do
  flow reno 60000
  flow cubic 60000
  flow bbr 60000
  flow cubic 600000
done

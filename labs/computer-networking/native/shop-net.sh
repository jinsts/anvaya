# The shop.test network that this subject's recordings share: a client, a
# router and a server, each in a namespace of its own, joined by two veth
# pairs. Sourced by a lesson's script after the helpers of scripts/native.ts,
# in the client's namespace. Addresses are fixed so captures can be compared.
#
#   client 10.0.1.2 -- 10.0.1.1 router 10.0.2.1 -- 10.0.2.2 server (shop.test)
#   client0            left0          right0        server0
peer router
peer server
ip link add client0 address 02:00:00:00:01:02 type veth \
  peer name left0 address 02:00:00:00:01:01 netns "$(peer_pid router)"
in_peer router ip link add right0 address 02:00:00:00:02:01 type veth \
  peer name server0 address 02:00:00:00:02:02 netns "$(peer_pid server)"

ip address add 10.0.1.2/24 dev client0
ip link set client0 up
in_peer router ip address add 10.0.1.1/24 dev left0
in_peer router ip link set left0 up
in_peer router ip address add 10.0.2.1/24 dev right0
in_peer router ip link set right0 up
in_peer server ip address add 10.0.2.2/24 dev server0
in_peer server ip link set server0 up

ip route add default via 10.0.1.1
in_peer server ip route add default via 10.0.2.1
in_peer router sh -c 'echo 1 >/proc/sys/net/ipv4/ip_forward'

# capture_in PEER NAME INTERFACE COUNT [FILTER...]: capture_start, on one of a
# peer's interfaces. capture_wait and capture_print then work as usual.
capture_in() {
  shop_peer=$1
  shop_name=$2
  shop_interface=$3
  shop_count=$4
  shift 4
  in_peer "$shop_peer" timeout "${ANVAYA_CAPTURE_SECONDS:-10}" \
    tcpdump -Z root -p -U -n -i "$shop_interface" -c "$shop_count" \
    -w "$shop_name.pcap" "$@" 2>"$shop_name.err" &
  eval "anvaya_capture_$shop_name=$!"
  eval "anvaya_count_$shop_name=$shop_count"
  shop_tries=0
  until grep -q 'listening on' "$shop_name.err"; do
    shop_tries=$((shop_tries + 1))
    if [ "$shop_tries" -gt 200 ]; then
      cat "$shop_name.err" >&2
      echo "tcpdump never listened on $shop_interface" >&2
      return 1
    fi
    sleep 0.05
  done
}

# serve_in PEER COMMAND...: start a server in a peer and wait until it prints
# "ready"; it is stopped with the script.
serve_in() {
  shop_peer=$1
  shift
  nsenter -t "$(peer_pid "$shop_peer")" -n -- "$@" >ready &
  anvaya_peers="$anvaya_peers $!"
  until grep -q ready ready; do sleep 0.05; done
}

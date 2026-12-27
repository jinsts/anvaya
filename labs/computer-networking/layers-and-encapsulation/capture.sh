# The handshake's SYN and SYN-ACK, then the client's three data segments, with
# their Ethernet headers. Seeing both SYNs lets tcpdump number the data
# relative to them.
. ./link.sh
capture_start request veth0 5 \
  'tcp[tcpflags] & tcp-syn != 0 or (src host 10.0.0.1 and (ip[2:2] - ((ip[0] & 0xf) << 2) - ((tcp[12] & 0xf0) >> 2)) != 0)'
node client.mjs
capture_wait request
capture_print request -e
ip -o link show veth0 | grep -o 'mtu [0-9]*'

# A 4,300-byte reply from shop.test, captured where it leaves the server's
# kernel: first as Linux hands it to the device, then with the device limited
# to one segment per packet, so the kernel cuts it itself.
. ./shop-net.sh
serve_in server node reply.mjs serve

# The SYN-ACK comes first, so that tcpdump numbers the reply from 1.
reply='src port 443 and (tcp[tcpflags] & tcp-syn != 0 or greater 100)'
capture_in server whole server0 2 "$reply"
node reply.mjs get 10.0.2.2 4300
capture_wait whole
echo 'device cuts the segments:'
capture_print whole -e | tail -n +2

in_peer server ip link set server0 gso_max_segs 1
capture_in server cut server0 4 "$reply"
node reply.mjs get 10.0.2.2 4300
capture_wait cut
echo 'kernel cuts the segments:'
capture_print cut -e | tail -n +2

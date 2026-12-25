# One SYN from the client to shop.test, captured on both sides of the router,
# as hex with its Ethernet header.
. ./shop-net.sh
serve_in server node reply.mjs serve

syn='tcp[tcpflags] == tcp-syn'
capture_start near client0 1 "$syn"
capture_in server far server0 1 "$syn"
node reply.mjs get 10.0.2.2 1
capture_wait near
capture_wait far
echo client0
capture_print near -xx
echo server0
capture_print far -xx

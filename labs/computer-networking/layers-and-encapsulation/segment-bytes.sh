# The headers of the write's first data segment: the first 66 bytes of the
# frame, Ethernet, IPv4 and TCP with its options. Ports, sequence numbers and
# timestamps vary from run to run, so this is a measurement.
. ./link.sh
capture_start segment veth0 1 -s 66 'src host 10.0.0.1 and (ip[2:2] - ((ip[0] & 0xf) << 2) - ((tcp[12] & 0xf0) >> 2)) != 0'
node client.mjs
capture_wait segment
capture_print segment -xx

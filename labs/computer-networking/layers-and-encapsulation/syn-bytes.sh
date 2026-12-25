# The client's SYN as bytes, Ethernet header included. The bytes vary from run
# to run (ports, sequence numbers, timestamps), so this is a measurement.
. ./link.sh
capture_start syn veth0 1 'src host 10.0.0.1 and tcp[tcpflags] == tcp-syn'
node client.mjs
capture_wait syn
capture_print syn -xx

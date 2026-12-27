# The same 3,000-byte write with segmentation offload left at its default,
# captured on the client's veth and on the server's. What each side shows
# depends on offload timing, so this is a measurement, not an artifact.
. ./link.sh
ip link set veth0 gso_max_segs 65535
DATA='src host 10.0.0.1 and (ip[2:2] - ((ip[0] & 0xf) << 2) - ((tcp[12] & 0xf0) >> 2)) != 0'
capture_start sender veth0 100 "$DATA"
in_peer server timeout 3 tcpdump -Z root -p -U -n -i veth1 -w receiver.pcap "$DATA" 2>receiver.err &
receiver=$!
until grep -q 'listening on' receiver.err 2>/dev/null; do sleep 0.05; done
node client.mjs
# The receiver's capture stops after 3 seconds; the sender's is stopped a
# second after the client exits.
sender=$(eval "echo \$anvaya_capture_sender")
sleep 1
kill "$sender" 2>/dev/null || :
wait "$sender" 2>/dev/null || :
wait "$receiver" 2>/dev/null || :
echo '# sender'
capture_print sender
echo '# receiver'
tcpdump -Z root -n -t -r receiver.pcap 2>/dev/null

# Four messages, sent with four writes: the segments that carry them, and the
# reads that receive them. Then the same messages as datagrams, and a write
# that is too large for the send buffer.
peer server
ip link add veth0 type veth peer name veth1 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
in_peer server node cuts-server.mjs >server.txt &
until in_peer server ss -Hltn | grep -q 8080; do sleep 0.05; done

capture_start all veth0 100 --immediate-mode 'tcp port 8080'
node cuts-client.mjs >client.txt &
arrived() { in_peer server ss -tnH 'sport = :8080' | awk '{ print $2 }'; }
until [ "$(wc -l <client.txt)" -eq 4 ] &&
  [ "$(arrived)" = "$(awk '{ n += $2 } END { print n }' client.txt)" ]; do
  sleep 0.05
done
echo '# writes'
cat client.txt
echo '# segments'
# Those after the server's answer to the first message.
capture_print all | sed -n '1,/0.2.8080 >.*length [1-9]/d
  s/.*0.2.8080 >.*length 0.*/server acknowledges/p
  s/.*> .*0.2.8080.*length \([1-9][0-9]*\).*/client sends \1/p'
echo '# reads'
echo go >read.go
until [ "$(awk '{ n += $2 } END { print n }' server.txt)" -gt 131 ]; do
  sleep 0.05
done
cat server.txt
echo '# datagrams'
echo go >datagrams.go
until [ "$(grep -c datagram server.txt)" -eq 4 ]; do sleep 0.05; done
grep datagram server.txt
echo '# short write'
# Fixed buffers of 64 KiB, instead of ones that grow.
for buffer in tcp_rmem tcp_wmem; do
  echo 4096 65536 65536 >/proc/sys/net/ipv4/$buffer
done
node short.mjs

# The packets of three ways to close, and clients that wait for an answer.
capture_start closing lo 1000 --immediate-mode 'tcp portrange 8081-8083'
node packets.mjs 8081 'client write 100' 'client shutdown' 'server read' \
  'server write 300' 'server close' 'client read' 'client close'
node packets.mjs 8082 'server close' 'client write 100'
node packets.mjs 8083 'client write 100' 'server write 9' 'server close'
sleep 0.1
kill -INT "$anvaya_capture_closing"
wait "$anvaya_capture_closing" || true
# Only data, FIN and RST: an ACK without data says nothing about closing.
packets() {
  echo "# $2"
  capture_print closing "port $1" | awk -v "port=$1" '
    { from = $2 ~ "\\." port "$" ? "server" : "client"
      bytes = 0
      if (match($0, /length [0-9]+/)) bytes = substr($0, RSTART + 7, RLENGTH - 7)
      if (bytes > 0) print from, bytes, "bytes"
      if ($6 ~ /F/) print from, "FIN"
      if ($6 ~ /R/) print from, "RST" }'
}
packets 8081 half-close
packets 8082 'write after close'
packets 8083 'unread data'

# A server whose program is stopped, and then its cable is pulled.
trap 'kill -KILL "$(cat pid)"; trap "" TERM; kill -s TERM 0' EXIT
peer server
ip link add veth0 type veth peer name veth1 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
in_peer server sh -c 'echo $$ >pid; exec node relay.ts 10.0.0.2 8080' &
until in_peer server ss -Hltn | grep -q 8080; do sleep 0.05; done
kill -STOP "$(cat pid)"
node wait.mjs 10.0.0.2 8080 - - &
# Until the kernel of the server has confirmed the request.
until in_peer server ss -Htn | grep -q '^ESTAB *5 '; do sleep 0.05; done
until ss -Htn | grep -q '^ESTAB *0 *0 '; do sleep 0.05; done
timer() {
  ss -Htno | awk -v "when=$1" '
    { print when ":", $1 ", Send-Q", $3 ",", ($6 ? "a timer runs" : "no timer") }'
}
echo '# waiting for an answer'
timer 'program stopped'
in_peer server ip link set veth1 down
sleep 0.5
timer 'cable pulled'

echo '# a slow answer: 12 bytes, one every 100 ms'
node drip.mjs 8084 12 100 &
until ss -Hltn | grep -q 8084; do sleep 0.05; done
echo "no limit: $(node wait.mjs 127.0.0.1 8084 - -)"
echo "idle timeout 1000 ms: $(node wait.mjs 127.0.0.1 8084 1000 -)"
echo "deadline 1000 ms: $(node wait.mjs 127.0.0.1 8084 - 1000)"

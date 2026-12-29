# Five connections in one capture, taken at the client and at the server.
. ./network.sh
listen() {
  tcpdump -Z root -p -U -n --immediate-mode -i "$1" -w "$2" 2>"$2.err" &
  until grep -q 'listening on' "$2.err"; do sleep 0.05; done
}
listen veth0 client.pcap
client=$!
cat >listen.sh <<'END'
echo $$ >server.pid
exec tcpdump -Z root -p -U -n --immediate-mode -i veth1 -w server.pcap 2>server.err
END
in_peer server sh listen.sh &
until grep -q 'listening on' server.err 2>/dev/null; do sleep 0.05; done

# On the way, the router loses one order, and later one answer.
in_peer router nft add table ip lose
in_peer router nft add chain ip lose forward \
  '{ type filter hook forward priority 0; }'
lose() {
  in_peer router nft add rule ip lose forward "$@" numgen inc mod 1000 == 0 drop
}
lose tcp dport 9001 ip length '>' 100
lose tcp sport 9002 'tcp flags & (syn|ack|fin) == ack'

get() { curl -q -sS -o body --noproxy '*' "$@"; }
get --resolve shop.test:80:10.0.0.2 http://shop.test/prices
get --cacert cert.pem --resolve shop.test:443:10.0.0.2 https://shop.test/prices
curl -q -s --noproxy '*' http://10.0.0.2:81/ || true
node order.mjs 9001
node order.mjs 9002
sleep 0.3
kill "$client" "$(cat server.pid)"
wait "$client" || true

show() {
  file=$1
  shift
  tcpdump -Z root -n -t -r "$file" "$@" 2>/dev/null
}
echo '# port 80'
show client.pcap port 80
echo '# new connections'
show client.pcap 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn' | sed 's/, win.*//'
# curl may close before the server's last encrypted word, and then its kernel
# answers with a reset. That happens in most runs, but not in all.
echo '# resets'
show client.pcap 'tcp[tcpflags] & tcp-rst != 0 and not port 443' | sed 's/, seq.*//'
echo '# readable on port 80'
show client.pcap -A port 80 |
  grep -ao 'GET /[a-z]*\|shop\.test' | sort -u
echo '# readable on port 443'
show client.pcap -A port 443 |
  grep -ao 'GET /[a-z]*\|shop\.test' | sort -u
# The order and its answers, without the handshake and the end.
for case in '9001 an order is lost' '9002 an answer is lost'; do
  port=${case%% *}
  for side in client server; do
    echo "# ${case#* }, at the $side"
    show "$side.pcap" "port $port" |
      grep 'length 100\|ack 101,' | sed 's/^IP //; s/, win [0-9]*//'
  done
done

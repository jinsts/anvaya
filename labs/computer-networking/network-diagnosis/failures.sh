# One shop, and five requests that fail for five different reasons.
LISTENERS=3
. ./network.sh
in_peer router nft add table ip wall
in_peer router nft add chain ip wall forward \
  '{ type filter hook forward priority 0; }'
# Whatever took a time says only how many seconds.
seconds() { sed 's/after \([0-9]\)[0-9]* m[a-z]*/after \1 s/'; }
get() {
  curl -q -sS -o body --noproxy '*' --cacert cert.pem --connect-timeout 2 \
    "$@" 2>&1 | head -n 1 | seconds
}

echo '# 1'
dig @10.0.0.2 shpo.test | grep -o 'status: [A-Z]*'
echo '# 1, the right name'
dig +short @10.0.0.2 shop.test

echo '# 2'
in_peer router nft add rule ip wall forward tcp dport 8443 drop
capture_start two veth0 2 'tcp port 8443'
get https://10.0.0.2:8443/prices
capture_wait two
capture_print two | sed 's/, options.*//'
echo '# 2, at the server'
in_peer server ss -Htan 'sport = :8443' | wc -l

echo '# 3'
get --resolve pay.test:443:10.0.0.2 https://pay.test/prices
echo '# 3, the names in the certificate'
openssl x509 -in cert.pem -noout -ext subjectAltName | grep -o 'DNS:.*'

echo '# 4'
# A firewall that knows every connection, and forgets the silent ones.
in_peer router sh -c 'cd /proc/sys/net/netfilter
  echo 0 >nf_conntrack_tcp_loose
  echo 1 >nf_conntrack_tcp_timeout_established'
in_peer router nft add rule ip wall forward ct state invalid \
  reject with tcp reset
cat >listen.sh <<'END'
echo $$ >server.pid
exec tcpdump -Z root -p -U -n --immediate-mode -i veth1 -w server.pcap 'tcp port 80 and tcp[tcpflags] & (tcp-push|tcp-rst) != 0' 2>server.err
END
in_peer server sh listen.sh &
far=$!
until grep -q 'listening on' server.err 2>/dev/null; do sleep 0.05; done
capture_start four veth0 4 'tcp port 80 and tcp[tcpflags] & (tcp-push|tcp-rst) != 0'
node keep.mjs 2500
capture_wait four
sleep 0.2
kill "$(cat server.pid)"
wait $far || true
short() { sed 's/, .*length/, length/; s/: HTTP.*//'; }
capture_print four | short
echo '# 4, at the server'
tcpdump -Z root -n -t -r server.pcap 2>/dev/null | short

echo '# 5'
node upload.mjs &
upload=$!
# What limits the sender, in tenths of the time.
limits() {
  ss -Htino 'dport = :9001' | tr ' ' '\n' |
    sed -n 's/^timer:(\([a-z]*\),.*/timer \1/p; s/^rwnd_limited:.*(\([0-9]*\).*%)$/waits for the receiver \1/p'
}
until limits | awk '/persist/ { t = 1 } $5 >= 90 { r = 1 } END { exit !(t && r) }'; do
  sleep 0.1
done
limits | sed 's/receiver [0-9]*/receiver: more than 90 % of the time/'
echo '# 5, at the server'
in_peer server ss -Htn 'sport = :9001' |
  awk '{ print ($2 > 10000 ? "more than 10,000" : $2), "bytes that nobody has read" }'
kill $upload

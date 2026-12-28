# curl and a client of our own against an HTTP/2 server.
ip link set lo up
listening() {
  until [ -n "$(ss -Hltn "sport = :$1")" ]; do sleep 0.02; done
}
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout key.pem -out cert.pem -subj /CN=shop.test \
  -addext subjectAltName=DNS:shop.test 2>/dev/null
: >requests.log
node server.mjs 80 &
node server.mjs 443 tls &
listening 80
listening 443
set -f
get() {
  curl -q -sS --noproxy '*' --cacert cert.pem --resolve shop.test:443:127.0.0.1 "$@"
}
logged() {
  sort requests.log
  : >requests.log
}
three='-o a -o b -o c https://shop.test/photo1 https://shop.test/photo2 https://shop.test/photo3'

echo '# what both sides agree on'
get -v -o a https://shop.test/photo1 2>&1 |
  sed -n 's/^\* \(ALPN: .*\)/\1/p; s/^\* \(using HTTP.*\)/\1/p; s/^\* \(\[HTTP.*OPENED.*\)/\1/p'
logged >before
echo '# three files at once with HTTP/1.1'
get --http1.1 --parallel --parallel-immediate $three
logged | sed 's/: .*//' | uniq -c | wc -l | sed 's/^ */connections: /'
echo '# three files at once with HTTP/2'
get --http2 --parallel $three
logged
echo '# the frames of four answers'
node frames.mjs 80 /offers /photo1 /photo2 /photo3

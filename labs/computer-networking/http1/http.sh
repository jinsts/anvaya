# curl and raw bytes against a small shop, and requests in early data.
ip link set lo up
listening() {
  until [ -n "$(ss -Hltn "sport = :$1")" ]; do sleep 0.02; done
}
: >requests.log
node server.mjs &
listening 80
web='--http1.1 --noproxy * --resolve shop.test:80:127.0.0.1'
set -f
get() { curl -q -sS $web "$@"; }
# logged: the server's lines since the last call.
logged() {
  cat requests.log
  : >requests.log
}
visible() { sed 's/\r$/\\r\\n/'; }

echo '# one request'
get -v http://shop.test/logo 2>&1 | sed -n 's/\r$//; /^[<>]/p; /^logo/p'
logged >before
echo '# a body in chunks'
get --raw -i http://shop.test/stock | visible
logged >before
echo '# one command for three files'
get http://shop.test/a http://shop.test/b http://shop.test/c >answers
logged | sed '/^ready/d'
echo '# three commands'
for file in a b c; do get http://shop.test/$file >answers; done
logged | sed '/^ready/d'
echo '# a fast request behind a slow one'
host='Host: shop.test\r\n'
node raw.mjs "GET /slow HTTP/1.1\r\n$host\r\nGET /fast HTTP/1.1\r\n${host}Connection: close\r\n\r\n" >answers
logged
echo '# the answers to both'
sed -n '/^HTTP/p; /^slow/p; /^fast/p' answers
echo '# two lengths for one body'
node raw.mjs "POST /a HTTP/1.1\r\n${host}Content-Length: 4\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n" |
  sed -n '/^HTTP/p'
logged

# twice METHOD URL: one command with two requests. The server breaks the
# connection of the second one, after it has done what was asked.
twice() {
  echo "# one command to $1 an order"
  get http://shop.test/logo --next -q -v -sS $web -X "$1" -d item=teapot "$2" 2>&1 |
    grep -o 'Connection died.*'
  logged | sed '/^ready/d; /logo/d'
  get http://shop.test/orders
  logged >before
}
twice POST http://shop.test/orders
twice PUT http://shop.test/orders/7

openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout key.pem -out cert.pem -subj /CN=shop.test \
  -addext subjectAltName=DNS:shop.test 2>/dev/null
node early.mjs &
listening 443
echo '# in early data'
tls='--http1.1 --noproxy * --cacert cert.pem --tls-earlydata --resolve shop.test:443:127.0.0.1'
status='%{http_code}\n'
curl -q -sS $tls -w "$status" https://shop.test/a \
  --next -q -v -sS $tls -w "$status" -d item=teapot https://shop.test/orders 2>&1 |
  sed -n 's/\r$//; s/.*\(Server accepted.*early data\).*/\1/p; /^[0-9]\{3\}$/p'
echo '# without early data'
curl -q -sS ${tls% --tls-earlydata*} --resolve shop.test:443:127.0.0.1 -w "$status" -d item=teapot https://shop.test/orders

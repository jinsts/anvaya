# TLS handshakes as the client and a listener on the way see them.
ip link set lo up
# A test authority and a certificate for shop.test. The dates are fixed, and
# the machine's own trusted certificates are never used.
dates='-not_before 20260101000000Z -not_after 20300101000000Z'
key='-newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes'
openssl req -x509 $key $dates -keyout ca.key -out ca.pem \
  -subj '/CN=Test CA' 2>/dev/null
openssl req -x509 $key $dates -CA ca.pem -CAkey ca.key -keyout key.pem \
  -out cert.pem -subj '/CN=shop.test' \
  -addext 'subjectAltName=DNS:shop.test' \
  -addext 'basicConstraints=critical,CA:FALSE' 2>/dev/null

listening() {
  until [ -n "$(ss -Hltn "sport = :$1")" ]; do sleep 0.02; done
}
# serve PORT OPTIONS: a server that keeps its input open.
serve() {
  port=$1
  shift
  sleep 60 | openssl s_server -accept "$port" -cert cert.pem -key key.pem \
    "$@" >"server$port" 2>&1 &
  listening "$port"
}
# hello NAME PORT TICKETS OPTIONS: one connection that lasts until the client
# has received so many tickets, and then ends properly.
hello() {
  hello=$1 to=$2 tickets=$3
  shift 3
  : >done
  : >"$hello.client"
  until [ -s done ]; do sleep 0.02; done |
    openssl s_client -connect "127.0.0.1:$to" -msg \
      -servername shop.test -CAfile ca.pem -no-CApath -no-CAstore \
      -verify_return_error "$@" >"$hello.client" 2>&1 &
  client=$!
  until [ "$(grep -c '^<<<.*NewSessionTicket' "$hello.client")" -ge "$tickets" ] &&
    grep -q 'Verify return code' "$hello.client"; do sleep 0.02; done
  echo yes >done
  wait "$client"
}
tap() {
  node tap.mjs "$2" "$3" ${4:-} >"$1.tap" &
  tapping=$!
  listening "$2"
}
# messages FILE: the handshake messages, in the client's order.
messages() {
  sed -n -e 's/^>>> .*Handshake \[length \(....\)\], /client \1 /p' \
    -e 's/^<<< .*Handshake \[length \(....\)\], /server \1 /p' "$1" |
    while read -r from length name; do
      # A signature's length varies from one run to the next.
      case $name in
        ClientHello | ServerHello) echo "$from $name $((0x$length)) bytes" ;;
        *) echo "$from $name" ;;
      esac
    done
}

serve 4431
serve 4432 -groups P-256
# This server keeps no list of the tickets it has seen, so it cannot tell a
# repeated first flight from a new one.
serve 4433 -early_data -no_anti_replay
serve 4434 -early_data
serve 4435 -tls1_2

# connection NAME PORT TICKETS OPTIONS: print both views of one connection.
connection() {
  tap "$1" "1$2" "$2"
  name=$1 port=$2 count=$3
  shift 3
  hello "$name" "1$port" "$count" "$@"
  wait "$tapping"
  echo "# $name"
  grep -Eo '^(New|Reused), TLSv1..' "$name.client"
  # The method both sides chose for their key shares.
  sed -n 's/^Negotiated TLS1.3 group: /key shares: /p' "$name.client"
  messages "$name.client"
  echo "# $name, on the way"
  cat "$name.tap"
}
connection full 4431 2
connection retry 4432 2
connection tls12 4435 1
# A first connection keeps its ticket; the next one uses it.
hello visit 4434 2 -sess_out ticket
connection resumed 4434 1 -sess_in ticket
printf 'POST /orders' >order
hello visit 4434 2 -sess_out ticket
connection early 4434 1 -sess_in ticket -early_data order

echo '# one bit changed on the way'
tap changed 14436 4431 change
openssl s_client -connect 127.0.0.1:14436 -servername shop.test -CAfile ca.pem \
  -no-CApath -no-CAstore >changed.client 2>&1 </dev/null || true
grep -o 'SSL alert number.*\|SSL routines:[^:]*:[^:]*' changed.client

# settled PORT: until the server has closed every connection on this port.
settled() {
  while ss -Hta "sport = :$1" | grep -qv '^LISTEN\|^TIME-WAIT'; do
    sleep 0.02
  done
}
for port in 4433 4434; do
  echo "# order sent again to $port"
  hello visit "$port" 2 -sess_out ticket
  settled "$port"
  before=$(grep -c 'POST /orders' "server$port" || true)
  tap again "2$port" "$port" replay
  hello again "2$port" 1 -sess_in ticket -early_data order
  wait "$tapping"
  tail -n 1 again.tap
  settled "$port"
  after=$(grep -c 'POST /orders' "server$port" || true)
  echo "orders received: $((after - before))"
done

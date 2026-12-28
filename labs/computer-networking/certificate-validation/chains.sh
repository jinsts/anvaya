# What a client says about a server's certificates, and what the server hears.
ip link set lo up
export OPENSSL_CONF=/dev/null
key='-newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes'

# issue NAME SUBJECT CA|user FROM TO [ISSUER [NAMES]]: a key and a certificate.
issue() {
  set -- "$1" "$2" "$3" "$4" "$5" "${6:-}" "${7:-}"
  kind=FALSE
  [ "$3" = CA ] && kind=TRUE
  openssl req -x509 $key -keyout "$1.key" -out "$1.pem" -subj "/CN=$2" \
    -not_before "$4"000000Z -not_after "$5"235959Z \
    -addext "basicConstraints=critical,CA:$kind" \
    ${6:+-CA "$6.pem" -CAkey "$6.key"} ${7:+-addext "subjectAltName=$7"} \
    2>/dev/null
}
issue root 'Root CA' CA 20200101 20400101
issue issuing 'Issuing CA' CA 20240101 20290101 root
issue shop shop.test user 20260501 20260731 issuing \
  'DNS:shop.test,DNS:*.shop.test'
issue bank bank.test user 20260501 20260731 shop DNS:bank.test
issue plain plain.test user 20260501 20260731 issuing
# Somebody else's root with the same name.
issue twin 'Root CA' CA 20200101 20400101
issue staff 'Staff CA' CA 20240101 20290101
issue worker billing-job user 20260501 20260731 staff
# What a server sends after its own certificate.
cat shop.pem issuing.pem >forged.pem
cat plain.pem issuing.pem >mixed.pem

june=1780315200   # 2026-06-01 12:00 UTC
august=1785585600 # 2026-08-01 12:00 UTC
mine='-no-CApath -no-CAstore'
port=4500

# serve CERTIFICATE KEY CHAIN OPTIONS: a server on the next port.
serve() {
  port=$((port + 1))
  name=$1 secret=$2 chain=$3
  shift 3
  sleep 60 | openssl s_server -accept "$port" -cert "$name.pem" \
    -key "$secret.key" ${chain:+-cert_chain "$chain.pem"} "$@" \
    >"$port.server" 2>&1 &
  until [ -n "$(ss -Hltn "sport = :$port")" ]; do sleep 0.02; done
}
# visit TITLE NAME DAY ROOT OPTIONS: one client, and what both sides say.
visit() {
  title=$1 asked=$2 day=$3 trusted=$4
  shift 4
  echo "# $title"
  before=$(wc -l <"$port.server")
  openssl s_client -connect "127.0.0.1:$port" -servername "$asked" \
    -verify_hostname "$asked" -attime "$day" -CAfile "$trusted.pem" $mine \
    -verify_return_error "$@" >client 2>&1 </dev/null || true
  # The server has read everything once its side of the connection is closed.
  while ss -Hta "sport = :$port" | grep -qv '^LISTEN\|^TIME-WAIT'; do
    sleep 0.02
  done
  sed -n 's/^ \([0-9]\) s:CN *= */sent \1: /p' client
  if grep -q '^verify error' client; then
    at=$(sed -n '/^verify error/q; s/^depth=\([0-9]*\).*/\1/p' client | tail -n 1)
    sed -n "s/^verify error:num=[0-9]*:\(.*\)/client: \1 at $at/p" client
  else
    echo 'client: accepts the certificate'
  fi
  tail -n +"$((before + 1))" "$port.server" >heard
  sed -n 's/.*:\(ssl\/tls alert [^:]*\|tlsv1[^:]* alert [^:]*\).*/server reads: \1/p; s/.*routines:[^:]*:\(peer did not[^:]*\).*/server: \1/p' \
    heard | head -n 1
  # The name in a client's certificate, if the server asked for one.
  sed -n 's/^subject=CN *= */server: the client is /p' heard
}

serve shop shop issuing
visit complete shop.test $june root
visit 'another name' eu.pay.shop.test $june root
visit 'one label' eu.shop.test $june root
visit 'in august' shop.test $august root
visit 'other root' shop.test $june twin
serve shop shop ''
visit missing shop.test $june root
serve bank bank forged
visit forged bank.test $june root
serve shop shop mixed
visit 'one too many' shop.test $june root
serve plain plain issuing
visit 'no names' plain.test $june root

# The authority takes the certificate back and publishes a list of such.
printf '[ca]\ndefault_ca=c\n[c]\ndatabase=index\ndefault_md=sha256\n' >ca.conf
: >index
openssl ca -config ca.conf -cert issuing.pem -keyfile issuing.key \
  -revoke shop.pem 2>/dev/null
openssl ca -config ca.conf -cert issuing.pem -keyfile issuing.key -gencrl \
  -crl_lastupdate 20260531000000Z -crl_nextupdate 20260630000000Z \
  -out list.pem 2>/dev/null
serve shop shop issuing
visit 'revoked, no list' shop.test $june root
visit 'revoked, with the list' shop.test $june root -crl_check -CRL list.pem

# This server asks its clients for a certificate, too.
serve shop shop issuing -Verify 1 -verify_return_error -attime $june \
  -CAfile staff.pem $mine
visit 'no client certificate' shop.test $june root
visit 'client certificate' shop.test $june root -cert worker.pem -key worker.key

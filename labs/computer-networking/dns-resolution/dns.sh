# dig asks three authoritative servers, and then a resolver that asks them.
for n in 1 2 3 53; do ip address add "10.0.0.$n/32" dev lo; done
node zones.mjs
node authority.ts 10.0.0.1 . &
node authority.ts 10.0.0.2 test &
node authority.ts 10.0.0.3 shop.test &
node resolver.ts 10.0.0.53 10.0.0.1 &
ready() { ss -Hlun "src $1:53" | grep -q .; }
for n in 1 2 3 53; do until ready "10.0.0.$n"; do sleep 0.05; done; done

plain='+norecurse +noedns +nocookie +noall'
squeeze() { sed -n 's/[[:space:]][[:space:]]*/ /g; /^[^;]/p'; }
for n in 1 2 3; do
  echo "# ask 10.0.0.$n for shop.test"
  dig $plain +answer +authority +additional @10.0.0.$n shop.test | squeeze
done
for zone in . test shop.test; do : >"$zone.log"; done
# asked: the zones whose servers were asked since the last call.
asked() {
  zones=
  for zone in . test shop.test; do
    if grep -q . "$zone.log"; then zones="$zones $zone"; fi
    : >"$zone.log"
  done
  echo "asked:${zones:- nobody}"
}
ask() { dig +noedns +nocookie +noall +answer @10.0.0.53 "$1" | squeeze; }
status() {
  dig +noedns +nocookie +noall +comments @10.0.0.53 "$1" |
    sed -n 's/.*status: \([A-Z]*\).*/\1/p'
}
address() { ask "$1" | cut -d ' ' -f 5; }
echo '# the resolver, asked twice for shop.test'
ask shop.test
asked
ask shop.test | awk '{ print $1, ($2 < 300 ? "less than 300" : $2), $3, $4, $5 }'
asked

echo '# the address of api.shop.test changes'
ask api.shop.test
asked
node zones.mjs api.shop.test 192.0.2.99
echo "right after the change: $(address api.shop.test)"
echo "10.0.0.3 says: $(dig $plain +answer +short @10.0.0.3 api.shop.test)"
asked >before
while [ "$(address api.shop.test)" = 192.0.2.20 ]; do sleep 0.1; done
echo "after its 5 seconds: $(address api.shop.test)"
asked

echo '# a name that comes too late'
status new.shop.test
node zones.mjs api.shop.test 192.0.2.99 new.shop.test 192.0.2.30
echo "right after it was added: $(status new.shop.test)"
while [ "$(status new.shop.test)" = NXDOMAIN ]; do sleep 0.1; done
echo "after the 5 seconds of the zone: $(address new.shop.test)"

echo '# the packets of one question'
capture_start udp lo 2 --immediate-mode 'host 10.0.0.3 and port 53'
dig $plain +answer @10.0.0.3 shop.test | squeeze
# Without the number that connects a question and its answer.
capture_print udp | sed 's/: [0-9]*/: /; s/:  */: /'
echo '# a question gets lost'
: >ignore-one
dig $plain +answer +time=1 +tries=2 @10.0.0.3 shop.test |
  sed 's/[[:space:]][[:space:]]*/ /g; /^$/d; /^; <<>>/d; /^;; global/d'
echo '# an answer that is too large'
: >shop.test.log
echo "addresses: $(dig $plain +short +answer @10.0.0.3 pool.shop.test | grep -c '^192')"
cat shop.test.log

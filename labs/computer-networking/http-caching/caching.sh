# curl asks for the same addresses again and again, through a small cache.
ip link set lo up
node origin.mjs 9000 &
node cache.mjs 8000 9000 &
for port in 8000 9000; do
  until [ -n "$(ss -Hltn "sport = :$port")" ]; do sleep 0.02; done
done
# The body, and what the cache says that it did.
get() {
  curl -q -sS --noproxy '*' -w '  %header{cache-status}\n' "$@"
}
prices=http://127.0.0.1:8000/prices

echo '# prices, which may be used for 2 s'
get "$prices"
get "$prices"
echo 'after 2.2 s:'
sleep 2.2
get "$prices"
get "$prices"
echo '# the prices change at the origin'
curl -q -sS --noproxy '*' -d '' http://127.0.0.1:9000/prices
get "$prices"
echo 'after 2.2 s:'
sleep 2.2
get "$prices"
echo '# a change that passes through the cache'
get "$prices" -d ''
get "$prices"
echo '# a cart, which must not be stored'
get http://127.0.0.1:8000/cart
get http://127.0.0.1:8000/cart
echo '# a page that depends on the language'
for language in en de en; do
  get -H "Accept-Language: $language" http://127.0.0.1:8000/page
done
echo '# asking the origin with an ETag'
curl -q -sS --noproxy '*' -i -H 'If-None-Match: "v3"' http://127.0.0.1:9000/prices |
  tr -d '\r' | grep -v '^$'

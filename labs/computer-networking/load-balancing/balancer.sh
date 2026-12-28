# curl sends requests through a small load balancer to three backends.
ip link set lo up
listening() {
  until [ -n "$(ss -Hltn "sport = :$1")" ]; do sleep 0.02; done
}
node backend.mjs a 9001 &
node backend.mjs b 9002 &
node backend.mjs c 9003 &
node balancer.mjs 8004 4 turns 9001 9002 9003 &
node balancer.mjs 8007 7 turns 9001 9002 9003 &
node balancer.mjs 8008 7 turns 9001 9002 9003 &
node balancer.mjs 8009 7 least 9001 9002 9003 &
for port in 9001 9002 9003 8004 8007 8008 8009; do listening "$port"; done
get() {
  curl -q -sS --noproxy '*' --interface 127.0.0.9 "$@"
}
six() {
  get "http://127.0.0.1:$1/[1-6]"
}

echo '# layer 4: one connection, six requests'
six 8004
echo '# layer 4: three more connections'
for i in 7 8 9; do get "http://127.0.0.1:8004/$i"; done
echo '# layer 7: one connection, six requests'
six 8007

# A report of 600 ms runs, and six quick requests come one after the other.
beside_a_report() {
  get "http://127.0.0.1:$1/report" >report &
  report=$!
  # The next backend is chosen after the report's has been.
  sleep 0.2
  six "$1" | cut -d ' ' -f 1,2
  wait "$report"
  cut -d ' ' -f 1,2 report
}
echo '# in turns, while a report runs'
beside_a_report 8008
echo '# least busy, while a report runs'
beside_a_report 8009

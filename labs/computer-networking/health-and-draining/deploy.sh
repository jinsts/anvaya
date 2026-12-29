# A backend is stopped during a deploy: first without draining, then with it.
ip link set lo up
listening() {
  until [ -n "$(ss -Hltn "sport = :$1")" ]; do sleep 0.02; done
}
get() {
  curl -q -sS --noproxy '*' -w ' %{http_code}\n' "http://127.0.0.1:$1"
}
ended() {
  status=0
  wait "$1" || status=$?
  echo "a ended with status $status"
}
# deploy BALANCER_PORT A_PORT B_PORT [drain]
deploy() {
  mode=${4:-}
  node backend.mjs a "$2" $mode &
  a=$!
  node backend.mjs b "$3" &
  b=$!
  node balancer.mjs "$1" "$2" "$3" &
  balancer=$!
  for port in "$1" "$2" "$3"; do listening "$port"; done
  get "$1/report" >report &
  report=$!
  sleep 0.3
  kill -TERM "$a"
  echo 'a is told to stop'
  # Without draining, it ends at once.
  [ "$mode" ] || ended "$a"
  for i in 1 2 3 4; do echo "request $i: $(get "$1/")"; done
  for i in 1 2; do echo "check $i: $(get "$1/check")"; done
  for i in 5 6 7 8; do echo "request $i: $(get "$1/")"; done
  wait "$report"
  echo "report from before: $(cat report)"
  [ -z "$mode" ] || ended "$a"
  kill "$b" "$balancer"
}
echo '# without draining'
deploy 8001 9001 9002 2>/dev/null
echo '# with draining'
deploy 8002 9003 9004 drain 2>/dev/null

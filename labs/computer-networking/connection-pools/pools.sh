# A pool in front of relay, which closes a connection after 1 s without use.
ip link set lo up
node idle.mjs 8080 1000 &
server=$!
until [ -n "$(ss -Hltn 'sport = :8080')" ]; do sleep 0.02; done

echo '# 500 ms quiet'
node pool.mjs 8080 5000 500
echo '# 1500 ms quiet'
node pool.mjs 8080 5000 1500

# The same again, but the FIN of the server stays on its way.
nft add table ip slow
nft add chain ip slow output '{ type filter hook output priority 0; }'
nft add rule ip slow output tcp sport 8080 'tcp flags & fin == fin' drop
capture_start race lo 1000 --immediate-mode 'tcp port 8080'
echo '# 1500 ms quiet, and the FIN is still on its way'
node pool.mjs 8080 5000 1500
sleep 0.1
kill -INT "$anvaya_capture_race"
wait "$anvaya_capture_race" || true
echo '# the packets of that connection'
capture_print race | awk '
  { from = $2 ~ /\.8080$/ ? "server" : "client"
    bytes = 0
    if (match($0, /length [0-9]+/)) bytes = substr($0, RSTART + 7, RLENGTH - 7)
    if ($6 ~ /S/) print from, "SYN"
    if (bytes > 0) print from, bytes, "bytes"
    if ($6 ~ /F/) print from, "FIN"
    if ($6 ~ /R/) print from, "RST" }'

echo '# 1500 ms quiet, but the pool closes after 700 ms'
node pool.mjs 8080 700 1500
kill "$server"

# Five clients connect to a relay whose program is stopped. Its backlog is 2.
# A stopped program would not react to the runner's signal at the end.
trap 'kill -KILL "$(cat pid)"; trap "" TERM; kill -s TERM 0' EXIT
peer server
ip link add veth0 type veth peer name veth1 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
ip link set veth0 up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
listening() { in_peer server ss -Hltn | grep -q 8080; }
# start: the relay, and then stop its program but not its kernel.
start() {
  in_peer server sh -c 'echo $$ >pid; exec node relay.ts 10.0.0.2 8080 2' &
  until listening; do sleep 0.05; done
  kill -STOP "$(cat pid)"
}
show() {
  in_peer server ss -Hltn | awk '{ print "listening socket: Recv-Q", $2 ", Send-Q", $3 }'
  ss -Htan 'dport = :8080' | awk '{ print "clients in", $1 }' | sort | uniq -c |
    sed 's/^ *\([0-9]*\) \(.*\)/\2: \1/'
}
overflows() {
  in_peer server awk '/^TcpExt/ { if (n++) print $at; else
    for (i = 1; i <= NF; i++) if ($i == "ListenOverflows") at = i }' /proc/net/netstat
}

echo '# stopped'
start
node clients.mjs 5 >clients.txt &
clients=$!
until [ "$(ss -Htan 'dport = :8080' | wc -l)" -eq 5 ]; do sleep 0.02; done
sleep 0.1
show
echo "SYNs dropped because the queue was full: $(overflows)"
sort clients.txt
echo '# running again'
kill -CONT "$(cat pid)"
wait $clients
sort clients.txt | grep -v 'after 0 s'

echo '# a stopped server that is killed'
kill -STOP "$(cat pid)"
node clients.mjs 3 >clients.txt &
clients=$!
until [ "$(grep -c connected clients.txt)" -eq 3 ]; do sleep 0.02; done
kill -KILL "$(cat pid)"
wait $clients
sort clients.txt | grep -v connected

echo '# the SYNs of a client that finds the queue full'
start
node clients.mjs 3 >full.txt &
until [ "$(grep -c connected full.txt)" -eq 3 ]; do sleep 0.02; done
capture_start syns veth0 4 --immediate-mode 'tcp[tcpflags] == tcp-syn'
node clients.mjs 1 >last.txt &
capture_wait syns
tcpdump -Z root -n -tt -r syns.pcap 2>last.err | awk '
  { if (!start) start = $1; printf "SYN after %.0f s\n", $1 - start }'

# Shared by this lesson's capture scripts: a client (this namespace, 10.0.0.1)
# and a server namespace (10.0.0.2) joined by a veth pair, with a Node.js
# server on port 443 that reads everything and closes.
peer server
ip link add veth0 address 02:00:00:00:00:01 type veth peer name veth1 \
  address 02:00:00:00:00:02 netns "$(peer_pid server)"
ip address add 10.0.0.1/24 dev veth0
# Hand the device one segment at a time, so a capture shows the frames that
# would cross a real link instead of offloaded super-packets.
ip link set veth0 gso_max_segs 1
ip link set veth0 up
in_peer server ip address add 10.0.0.2/24 dev veth1
in_peer server ip link set veth1 up
in_peer server node server.mjs &
anvaya_tries=0
until in_peer server ss -Htln | grep -q ':443 '; do
  anvaya_tries=$((anvaya_tries + 1))
  if [ "$anvaya_tries" -gt 200 ]; then
    echo 'the server never listened on 443' >&2
    exit 1
  fi
  sleep 0.05
done

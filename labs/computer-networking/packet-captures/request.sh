# One HTTPS request with everything before it: every packet with its time.
. ./network.sh
# The way to the client is slow, so that the answer takes some time.
in_peer server tc qdisc add dev veth1 root tbf rate 10mbit burst 3000 limit 1000000
capture_start all veth0 400 --immediate-mode 'port 53 or port 443' || true
address=$(dig +short @10.0.0.2 shop.test)
curl -q -sS -o body --noproxy '*' --cacert cert.pem \
  --resolve "shop.test:443:$address" 'https://shop.test/prices?size=100000'
sleep 0.2
tcpdump -Z root -n -tt -r all.pcap 2>/dev/null

# Independent practice

Implement `solve(host, timeout, events, initial)` in `starter.ts` before
opening `model.ts`. It runs one host's ARP module, following the reception
algorithm in RFC 826, with a cache that forgets entries:

- `host` is `{ ip, mac }`; `initial` is the starting cache of
  `{ ip, mac, seen }`, where `seen` is when the entry was added or updated.
- Events come in order, with times in seconds that never decrease.
  `{ kind: 'send', to }` means the host has an IP packet for that neighbour.
  `{ kind: 'arp', op, senderIp, senderMac, targetIp }` means an ARP request
  or reply arrives.
- Before each event, forget entries whose `seen` is `timeout` or more
  seconds ago.
- A packet for a cached address goes out as `{ kind: 'data', to: mac, ip }`.
  Otherwise it waits; only the first waiting packet for an address sends
  `{ kind: 'request', to: 'ff:ff:ff:ff:ff:ff', targetIp }`.
- For an ARP packet: if its sender's IP is cached, update the MAC and `seen`.
  If its target is this host, add the sender if it was not cached, and answer
  a request with `{ kind: 'reply', to: senderMac, targetIp: senderIp }`. Then,
  if the sender is now cached, send all its waiting packets as data frames.
- Return each event's frames in that order and the final cache sorted by
  address.
- Refuse with a `RangeError`: a malformed IPv4 or MAC address (a host's MAC
  may not be the broadcast address), a timeout that is not positive, a time
  that decreases, and a packet for the host's own address.

For example, with host `{ ip: '10.1.1.1', mac: '02:00:00:00:00:aa' }` and
an empty cache, a packet for `10.1.1.2` at time 0 sends one broadcast
request and waits; a reply from `10.1.1.2` at `02:00:00:00:00:bb` then sends
the data frame and leaves one cache entry.

Run `pnpm lab computer-networking/address-resolution` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why a host adds
the sender of a request for itself, and why it does not add the sender of a
request for someone else.

The recorded exchange (`neigh.txt`) comes from `neigh.sh`, run in network
namespaces by `labs/computer-networking/native/registry.ts`; see its README
for the tools. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.

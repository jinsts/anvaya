# Independent practice

Implement `solve(router, packets)` in `starter.ts` before opening `model.ts`.
It returns what a NAT router sends on for each packet: `{ from, to }`, or
`null` if it drops the packet.

- `router` is `{ address, ports: [first, last], idle }`.
- A packet is `{ at, on, from, to }`: a time in seconds, the side it arrives
  on (`'lan'` or `'wan'`), and two `address:port` strings. Packets come in time
  order; refuse others with a `RangeError`.
- **From the LAN:** if the router tracks a flow with this `from` and `to`, use
  its port. Otherwise start tracking one. Its port is the sender's own port if
  that is in the range and no tracked flow to the same `to` uses it, or else
  the lowest port in the range that no tracked flow to the same `to` uses. With
  none left, drop the packet. Forward it with the source replaced by the
  router's address and that port.
- **From the WAN:** forward it only if it is addressed to the router's address
  and the port of a tracked flow whose remote end is exactly `from`, with the
  destination replaced by the LAN host's address and port.
- Every forwarded packet, in either direction, restarts its flow's idle time. A
  flow is forgotten once `idle` seconds have passed since then.

For example, with `{ address: '203.0.113.1', ports: [40000, 49999], idle: 30 }`,
a packet from `10.0.0.1:40000` to `203.0.113.80:80` at 0 leaves from
`203.0.113.1:40000`, and an answer at 5 to that address and port goes to
`10.0.0.1:40000`. An answer at 40 is dropped.

Run `pnpm lab computer-networking/connection-tracking` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why the router can
use one port for two hosts at the same time, and when it cannot.

The recorded packets, tracked connections and timeouts (`nat.txt`) come from
`nat.sh`, run in network namespaces by
`labs/computer-networking/native/registry.ts`; see its README for the tools.
Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

# Independent practice

Implement `solve(payloadBytes, mtu, headers)` in `starter.ts` before opening
`model.ts`. It cuts a message into segments for one link and reports what the
headers cost:

- The MTU limits each packet: the network header, the transport header and
  the payload together. So one segment carries at most
  `mtu - headers.network - headers.transport` payload bytes.
- Fill segments in order; only the last may be short. A message of no bytes
  still sends one empty segment, as a SYN or a bare ACK does.
- Every segment repeats the network and transport headers and travels in its
  own frame with its own link header. `overhead` is the total header bytes
  across all segments.
- `efficiency` is payload bytes over all bytes sent, header bytes included,
  and 0 for no payload.
- A size that is not an integer, a negative size, or an MTU that leaves no
  room for payload is refused with a `RangeError`.

For example, 2,000 bytes over an MTU of 1,000 with headers
`{ link: 14, network: 20, transport: 20 }` give segments `[960, 960, 80]`,
overhead 162 and efficiency 2000 / 2162.

Run `pnpm lab computer-networking/layers-and-encapsulation` from the
repository root. Every case fails until you implement the starter; the
ordinary quality gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why the capture's
data segments carry 1,448 bytes when the SYN advertised an MSS of 1,460, and
what happens to the payload per segment when a tunnel adds its own headers.

The recorded capture (`capture.txt`), SYN bytes (`syn-bytes.json`) and the same
SYN on both sides of a router (`router.json`) come from `capture.sh`,
`syn-bytes.sh` and `router.sh`, run in network namespaces by
`labs/computer-networking/native/registry.ts`; see its README for the tools.
Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

# Independent practice

Implement `solve(ports, frames, ageing)` in `starter.ts` before opening
`model.ts`. It runs a learning switch whose ports are numbered from 1:

- Frames arrive in order. Each has a time in seconds that never decreases,
  the port it arrived on, and source and destination MAC addresses written as
  six lowercase hex pairs, such as `02:00:00:00:00:01`.
- Before each frame, forget every entry whose last frame came `ageing`
  seconds or more ago.
- Record the frame's source on its arrival port at this time, replacing any
  older entry for that address.
- Send the frame to every other port if its destination is a group address
  (the lowest bit of the first byte is 1, as in `ff:ff:ff:ff:ff:ff` or
  `33:33:00:00:00:01`) or is not in the table; nowhere if the destination is
  on the arrival port; otherwise to the destination's port.
- Return each frame's ports in ascending order, and the final table sorted by
  address as `{ address, port, seen }`.
- Refuse with a `RangeError`: fewer than 2 ports, an ageing time that is not
  positive, a port that does not exist, a time that decreases, an address that
  is not six lowercase hex pairs, and a group address as a source.

For example, on a 3-port switch with an ageing time of 300, a frame from
`02:00:00:00:00:0a` on port 2 to `02:00:00:00:00:0b` goes to ports 1 and 3,
and the table holds `{ address: '02:00:00:00:00:0a', port: 2, seen: 0 }`.

Run `pnpm lab computer-networking/ethernet-switching` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why a host that
moves to another port can stop receiving frames, and what ends that.

The recorded bridge capture (`learning.txt`) comes from `learning.sh`, run in
network namespaces by `labs/computer-networking/native/registry.ts`; see its
README for the tools. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.

# Independent practice

Implement `solve(events, minimum)` in `starter.ts` before opening `model.ts`. It
returns `{ srtt, rttvar, rto }` after each event: the average round trip, its
variation and the retransmission timeout of RFC 6298, in milliseconds.

- Before the first measurement, `srtt` and `rttvar` are `null` and `rto` is 1000.
- A number is a measured round trip. The first one becomes `srtt`, and half of
  it `rttvar`. For each later one, `rttvar` moves a quarter of the way to the
  distance between the measurement and the **old** `srtt`, and then `srtt` moves
  an eighth of the way to the measurement. Refuse a round trip that is not a
  positive, finite number with a `RangeError`.
- After a measurement, `rto` is `srtt` plus four times `rttvar`, but at least 1
  ms more than `srtt`, at least `minimum` and at most 60,000.
- `{ repeated: ms }` is a round trip of a segment that was sent twice. It changes
  nothing.
- `'timeout'` doubles `rto`, up to 60,000, and changes nothing else.

For example, `solve([80, 80, 'timeout'], 200)` gives timeouts of 240, 200 and 400.

Run `pnpm lab computer-networking/tcp-reliability` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why a path with irregular round trips
needs a longer timeout than a steady one with the same average.

The recorded segments, ACKs and timeouts (`loss.txt`) come from `loss.sh`, run in
network namespaces by `labs/computer-networking/native/registry.ts`; see its
README for the tools. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.

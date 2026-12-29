# Independent practice

Implement `solve(rtt, bandwidth, request)` in `starter.ts` before opening
`model.ts`. It times one HTTP request: `rtt` is the round-trip time in
milliseconds, `bandwidth` the path's rate in megabits per second (1 Mbps
carries 1,000 bits each millisecond), and `request` is
`{ setup, serverMs, bytes, warm?, window? }`.

- Setup steps cost round trips before the request leaves: `'dns'` 1, `'tcp'`
  1, `'tls12'` 2, `'tls13'` 1, `'tls13-0rtt'` 0.
- The request then takes half a round trip to reach the server, which spends
  `serverMs` before it starts the response of `bytes` bytes.
- The response goes in rounds of 1,460-byte segments (the last may be
  shorter). The first round sends 10 segments, or every segment if `warm`;
  each later round sends twice as many; no round sends more than
  `floor(window / 1460)`.
- A round's segments leave back to back at the bandwidth. The next round
  leaves one round trip after the round began, or when its last segment has
  left, whichever is later. Each segment arrives half a round trip after it
  leaves.
- Return `{ firstByte, done }`: when the first and the last segment arrive,
  in milliseconds from the start.
- Refuse with a `RangeError`: a round-trip time or bandwidth that is not a
  positive finite number, a negative server time, a size that is not a whole
  number of at least 1 byte, a window under 1,460 bytes or not whole, and an
  unknown setup step.

For example, at a 10 ms round trip and 1,000 Mbps, a 1,000-byte response over
a new TCP connection with a 2 ms server starts arriving after 10 + 5 + 2 ms,
plus 0.008 ms to transmit, plus 5 ms: 22.008 ms, which is also when it is
done.

Run `pnpm lab computer-networking/latency-and-bandwidth` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why a response
of 11 segments on a new connection takes a whole round trip longer than one
of 10.

The recorded connection (`rounds.txt`) comes from `rounds.sh`, run in network
namespaces by `labs/computer-networking/native/registry.ts`; see its README
for the tools. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.

# Independent practice

Implement `solve(chunks, limit)` in `starter.ts` before opening `model.ts`. It
finds the messages in a stream of bytes and returns `{ messages, rest }`.

- `chunks` is what each read returned, in order. A chunk is a list of bytes
  from 0 to 255 and can be empty. The chunks say nothing about where a message
  starts.
- Each message is preceded by its length in 4 bytes, the most significant byte
  first. The length does not count these 4 bytes, and it can be 0.
- `messages` holds the bytes of every complete message, in order, without the
  lengths.
- `rest` holds all bytes after the last complete message, including those of a
  length.
- Throw a `RangeError` as soon as a complete length is larger than `limit`, even
  if nothing of that message has arrived.

For example, `solve([[0, 0, 0, 1], [65, 0]], 10)` returns
`{ messages: [[65]], rest: [0] }`.

Run `pnpm lab computer-networking/socket-framing` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why a reader cannot go on with the next
message after it has refused a length.

`relay.ts` is a small service that answers each message with a copy of it. Later
labs of this chapter use it too. The recorded writes, segments and reads
(`cuts.txt`) come from `cuts.sh`, and the times of `exchange.json` from
`exchange.sh`, both run in network namespaces by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

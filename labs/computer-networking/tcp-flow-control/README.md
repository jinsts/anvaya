# Independent practice

Implement `solve(buffer, segment, events)` in `starter.ts` before opening
`model.ts`. It follows a TCP receiver with a buffer of `buffer` bytes and
returns `{ held, window, field }` after each event.

- `held` counts the bytes that have arrived and that the program has not read.
  `window` is what the sender may still send. At first nothing is held, and the
  window is the whole buffer.
- `{ receive: n }`: `n` bytes arrive. `held` grows and the window shrinks by `n`.
- `{ read: n }`: the program reads `n` bytes, and `held` shrinks.
- After either event, compare the free space, `buffer - held`, with the window.
  If it is larger by at least `segment` or by at least half the buffer, the
  window becomes the free space. Otherwise the window stays as it is.
- `field` is the window as the 16-bit header field carries it: the window
  divided by 2 to the power of the shift, rounded down. The shift is the
  smallest number from 0 to 14 with which the whole buffer fits into 65,535.
- Throw a `RangeError` if a count is not a positive integer, if more arrives
  than the window allows, if the program reads more than is held, or if the
  buffer is larger than 65,535 shifted by 14.

For example, with a buffer of 4,000 and segments of 1,000, receiving 1,000 bytes
gives `{ held: 1000, window: 3000, field: 3000 }`.

Run `pnpm lab computer-networking/tcp-flow-control` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why the window must not shrink by more than
what arrived, even if the receiver would like its memory back.

The recorded queues and windows (`window.txt`) come from `window.sh`, run in
network namespaces by `labs/computer-networking/native/registry.ts`; see its
README for the tools. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.

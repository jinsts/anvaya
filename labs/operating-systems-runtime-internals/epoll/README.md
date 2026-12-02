# Independent practice

Implement `solve(ticks, mode, chunk)` in `starter.ts` before opening
`readiness.ts`. `ticks` lists, for each turn of a readiness loop, the bytes
that arrive on each descriptor. After the arrivals of a tick, epoll_wait
reports descriptors in name order, and each reported descriptor's handler
reads at most `chunk` bytes (everything when `chunk` is `Infinity`):

- `'level'`: report every descriptor that has unread bytes;
- `'edge'`: report a descriptor only if bytes arrived on it since its last
  report, however much is still unread.

Return `{ ticks, left }`: for each tick, the reports as `{ fd, read }`, and the
bytes left on each descriptor, in name order. Throw a `RangeError` for a chunk
that is not a positive whole number or `Infinity`, or an arrival that is not a
whole number of bytes from 0, and a `TypeError` for an unknown mode.

Run `pnpm lab operating-systems-runtime-internals/epoll`. The attempt throws
until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why an
edge-triggered handler should read until `EAGAIN`.

## Recorded evidence

`ready.c` writes 10 KiB into a non-blocking pipe at once and runs a loop of
`epoll_wait` with a 50 ms timeout and a handler that reads 1 KiB per report,
level-triggered, edge-triggered, and edge-triggered reading until `EAGAIN`,
stopping when `epoll_wait` times out. It also reads an empty non-blocking
pipe. Its counts follow from epoll's rules, not from timing, so the shared
native runner (`../native/registry.ts`) compares its output with
`ready-output.txt`; `readiness.test.ts` checks every line against the model.

# Independent practice

Implement `solve(steps)` in `starter.ts` before opening `model.ts`. It follows
two ends of an open TCP connection on Linux and returns
`{ results, packets }`: what each call returns, and the segments that carry
data, a FIN or a RST, in order. Each step is one call, written as
`'client write 5'`, `'server read'`, `'client shutdown'` or `'server close'`.
What it sends arrives before the next step.

- `write N` returns `N`, sends `N` bytes and adds them to what the other end has
  not read yet. If the other end has already **closed**, its kernel answers with
  a RST.
- `read` returns the number of unread bytes and takes them all. With none left,
  it returns `'end'` if a FIN has arrived, or else the error of a reset, or else
  `'waits'`.
- `shutdown` ends only the caller's own direction: it sends a FIN, once, and
  returns `'ok'`. The other end can go on writing.
- `close` returns `'ok'`. With unread bytes it sends a RST. Otherwise it sends a
  FIN, unless one was sent before.
- Whoever receives a RST has an error waiting: `'EPIPE'` if a FIN had arrived
  before, or else `'ECONNRESET'`. The next `write` returns it, or the next `read`
  that reaches it. It is reported once. Later writes return `'EPIPE'`, and later
  reads `'end'`.
- `write` after the caller's own `shutdown` returns `'EPIPE'`. `shutdown` returns
  `'ENOTCONN'` once the connection is over: after a reset, or when both ends have
  sent a FIN. A connection that is over sends nothing.
- Throw a `RangeError` for a step that is none of these, for a write that is not
  a whole number of at least 1, and for a call after the same end has closed.

For example, `['client write 5', 'server read', 'server close', 'client read']`
gives the results `[5, 5, 'ok', 'end']` and the packets
`['client 5 bytes', 'server FIN']`.

Run `pnpm lab computer-networking/socket-timeouts` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why the first `write` after the other end
has closed still succeeds.

`calls.txt` is the output of `calls.c`, and `closing.txt` is recorded by
`closing.sh` in a network namespace, with the `relay` service of
`socket-framing`. Both are made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

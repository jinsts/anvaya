# Independent practice

Implement `solve(pool, requests)` in `starter.ts` before opening `model.ts`. It
decides on which connection each request goes out, and what comes of it.

`pool` is `{ size, keep, closesAfter, trip }`, and a request is
`{ at, takes, repeatable }`. All times are in ms on the client's clock. A packet
needs `trip` ms to the other side. Return one
`{ sent, used, done, result }` for each request.

**Which connection**

- A connection that is open and idle is used again. If there are several, take the one that was
  used last. Only if there is none, open a new one.
- There are never more than `size` connections. If all are busy, requests wait and
  go out in their order.
- The client closes a connection when it has been idle for `keep` ms, counted from the
  arrival of the last answer. At exactly `keep`, it is closed.

**What it costs**

- A new connection needs one round trip before the request can go out. `sent` is
  the time when it goes out, and `used` says whether the connection was
  used before.
- The answer arrives one round trip plus `takes` later. That is `done`.

**The server's limit**

- The server closes a connection `closesAfter` ms after it **sent** its last answer, if
  no request has arrived until then. One that arrives at exactly this moment is too late.
- The client knows of it one `trip` later. From that moment on, it does not use the
  connection any more.
- A request that arrives too late is answered with a reset. The client
  has it one round trip after it sent the request.
- If the request is `repeatable`, the client then sends it again on a new connection, which takes
  the place of the old one. `sent` and `used` stay those of the first try, `done`
  is the end of the second, and `result` is `'repeated'`.
- Otherwise `done` is the arrival of the reset, `result` is `'reset'`, and the
  place in the pool is free.

In all other cases, `result` is `'answered'`. Throw a `RangeError` if `size` is not a whole number from 1 on, or if a
request is earlier than the one before.

For example, with a `trip` of 10, a single request at 0 that takes 5 gives
`{ sent: 20, used: false, done: 45, result: 'answered' }`.

Run `pnpm lab computer-networking/connection-pools` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks
the reference against the same hidden contracts (`practice.test.ts`). Before opening the
reference, work out on paper how long the time is in which a request can meet a reset.

`pools.txt` is recorded by `pools.sh` in a network namespace. `idle.mjs` is
[relay](../socket-framing/relay.ts) with a time limit, and `pool.mjs` is a pool
with one connection. A rule of `nft` holds back the server's FIN, so that the
rare case happens every time. It is made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

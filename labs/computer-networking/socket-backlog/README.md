# Independent practice

Implement `solve({ backlog, patience, arrivals, accepts })` in `starter.ts`
before opening `model.ts`. It follows clients that connect to one listening
socket and returns `{ connected, accepted }` for each of them, in the order of
`arrivals`. All times are in milliseconds.

- Client `i` sends a SYN at `arrivals[i]` and repeats it every 1,000 ms, as long
  as less than `patience` has passed since the first one. It stops when it is
  connected.
- The kernel keeps connections that are complete but not yet accepted in a
  queue with room for `backlog + 1`. If there is room, a SYN completes the
  connection at once: `connected` is that time. If not, the SYN is dropped.
- `accepts` lists when the program calls `accept`, in ascending order. The call
  takes the connection that has waited longest: `accepted` is that time. If the
  queue is empty, the call waits, and the next SYN connects and is accepted at
  the same time, without using the queue.
- At the same time, calls to `accept` come first, and then the SYNs in the order
  of the clients.
- Use `null` for what never happens. Throw a `RangeError` if the backlog is not
  a whole number from 0, if the patience is not positive, if a time is negative,
  or if `accepts` is not in order.

For example, with a backlog of 0, a patience of 500, arrivals at 0 and 10 and no
call to `accept`, the result is
`[{ connected: 0, accepted: null }, { connected: null, accepted: null }]`.

Run `pnpm lab computer-networking/socket-backlog` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why a client can be connected although the
program has never seen it.

`backlog.txt` is recorded by `backlog.sh` in network namespaces, with the `relay`
service of `socket-framing`, and `bind.txt` is the output of `bind.c`. Both are made
by `labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

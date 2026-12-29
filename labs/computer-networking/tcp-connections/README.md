# Independent practice

Implement `solve(events)` in `starter.ts` before opening `model.ts`. It returns
the states of both ends of one TCP connection, `[client, server]`, after each
event, with RFC 9293's names: `CLOSED`, `LISTEN`, `SYN-SENT`, `SYN-RECEIVED`,
`ESTABLISHED`, `FIN-WAIT-1`, `FIN-WAIT-2`, `CLOSING`, `TIME-WAIT`, `CLOSE-WAIT`
and `LAST-ACK`.

- Both ends start in `CLOSED`. An event is `[side, action]`, with the side
  `'client'` or `'server'`.
- `listen` and `connect` need `CLOSED`. `connect` sends a SYN.
- `close` sends a FIN from `ESTABLISHED` or `CLOSE-WAIT`; from `LISTEN` or
  `SYN-SENT` it goes back to `CLOSED` and sends nothing. The tests never close
  in `SYN-RECEIVED`.
- `abort` goes to `CLOSED` from any other state. From `SYN-RECEIVED`,
  `ESTABLISHED`, `FIN-WAIT-1`, `FIN-WAIT-2` and `CLOSE-WAIT` it sends a RST.
- `expire` ends `TIME-WAIT`.
- `receive` takes the oldest segment on its way to that side and answers as the
  lesson's state diagram says. A segment stays on its way until then. None is
  lost, and each direction keeps its order.
- A segment that arrives in `CLOSED` is answered with a RST, unless it is one. A
  RST ends the connection, except that a server in `SYN-RECEIVED` goes back to
  `LISTEN`, and in `LISTEN` it changes nothing.
- Refuse an action that the state does not allow, and `receive` with nothing on
  its way, with a `RangeError`.

For example, `server listen`, `client connect`, `server receive` gives
`['CLOSED', 'LISTEN']`, `['SYN-SENT', 'LISTEN']` and
`['SYN-SENT', 'SYN-RECEIVED']`.

Run `pnpm lab computer-networking/tcp-connections` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain which end stays in TIME-WAIT, and what
would go wrong if it did not.

The recorded packets, socket states and errors (`lifecycle.txt`) come from
`lifecycle.sh`, run in network namespaces by
`labs/computer-networking/native/registry.ts`; see its README for the tools.
Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

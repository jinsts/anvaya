# Independent practice

Implement `solve(balancer, events)` in `starter.ts` before opening `model.ts`. It
decides, like a load balancer, which backend gets each request.

`balancer` is `{ layer, how, backends, sticky }`. A backend is `{ name, weight }`; a
missing weight counts as 1. An event is either a request
`{ at, connection, takes, session }`, or the end of a connection,
`{ at, connection, closes: true }`. `at` is the time in ms. `takes` says how long
the backend works on the request, and `session` may be missing. Return the
name of the backend for every request.

**When to choose**

- On layer 4, choose once for each connection. All its requests go to the same
  backend until it closes. If its name appears again after that, it is a new
  connection.
- On layer 7, choose for every request. If `sticky` is true and the request has a
  `session` that was seen before, take that session's backend instead of
  choosing. Layer 4 cannot see sessions, so there `sticky` changes nothing.

**How to choose**

- `'round robin'`: go through the backends in their order, again and again. A backend
  with weight 3 gets three turns in a row in every round.
- `'least busy'`: take the backend with the smallest load divided by its weight. On layer 4,
  the load is the number of open connections. On layer 7, it is the
  number of requests that are still running; one that ends exactly now has
  ended. If several are equal, take the first one **after** the backend that was
  chosen last, going round. At the start, begin with the first.

A request that did not need a choice does not use up a turn.

Throw a `RangeError` if there is no backend, if a weight is not a whole number from
1 on, or if an event is earlier than the one before.

For example, two requests on one connection, with backends `a` and `b` and round
robin, give `['a', 'a']` on layer 4 and `['a', 'b']` on layer 7.

Run `pnpm lab computer-networking/load-balancing` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks
the reference against the same hidden contracts (`practice.test.ts`). Before opening the
reference, think of a list of requests for which layer 4 with `'least busy'` is
worse than round robin.

`balancer.txt` is recorded by `balancer.sh` in a network namespace: `curl` 8.18 sends
requests through `balancer.mjs`, a small balancer in Node.js that works on layer 4 or 7. It is made by `labs/computer-networking/native/registry.ts`; see its README for the
tools. Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

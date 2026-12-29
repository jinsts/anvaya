# Independent practice

Implement `solve(settings, events)` in `starter.ts` before opening `model.ts`. It
decides, like a load balancer, what share of its normal traffic one backend
gets.

`settings` is `{ fall, rise, eject, slowStart }`. The last two may be missing. An
event is a health check `{ at, check }`, an answer to a real request
`{ at, answer }`, or a look `{ at, look: true }` that changes nothing. `check` and `answer` are true if
all was well, and `at` is a time in ms. Return the share in percent after every event. The backend is
healthy at the start, with 100.

**Checks from outside**

- `fall` failed checks in a row make it unhealthy, and `rise` good ones in a row make it
  healthy again.
- While it is unhealthy, the share is 0.

**Watching the answers**

- With `eject: { errors, for }`, so many bad answers in a row eject the backend for
  `for` ms, starting with the last of them. Until then the share is 0. At the end of that time it is back.
- Checks still count while it is ejected. If it is also unhealthy, both reasons have to end.
- Answers that come while the share is 0 do not count. When it becomes unhealthy or is ejected, the count of bad
  answers starts again.

**Slow start**

- With `slowStart`, the share grows evenly from 0 to 100 in so many ms, from the moment
  when the last reason ended. Round down. At the start it is 100 at once.

Throw a `RangeError` if `fall` or `rise` is below 1, or if an event is earlier than the
one before.

For example, with `fall` 1, `rise` 1 and `slowStart` 100, a failed check at 0, a good one at 10 and
a look at 60 give `[0, 0, 50]`.

Run `pnpm lab computer-networking/health-and-draining` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, decide which of your
variables have to be reset when the backend comes back.

`deploy.txt` is recorded by `deploy.sh` in a network namespace: `backend.mjs` gets a
SIGTERM while `curl` 8.18 sends requests through `balancer.mjs`, once without
draining and once with it. It is made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

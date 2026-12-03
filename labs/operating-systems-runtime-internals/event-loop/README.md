# Independent practice

Implement `solve(program, startup)` in `starter.ts` before opening
`phases.ts`. `program` lists callbacks the main module schedules at time 0:
each has a name, a kind (`timeout`, `immediate`, `io` or `close`), for a
timeout its delay and for I/O the time until its result is ready, an optional
cost in ms, and the callbacks it schedules when it runs. The loop starts at
`startup` ms.

Return each callback with its phase and the time it ran. Each iteration runs
the timers due by the time the phase starts (in due order, then the order
they were set; a delay under 1 ms counts as 1), then poll (I/O callbacks
whose results are ready, first blocking until the next I/O result or timer if
no immediate or close callback is waiting), then check (the immediates queued
before it), then close. A callback's cost advances the clock, and what it
schedules is scheduled at the time it runs. Throw a `RangeError` for an
unknown kind or a negative startup, delay or cost.

Run `pnpm lab operating-systems-runtime-internals/event-loop`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why an
immediate set inside an I/O callback always runs before a timeout of 0 set
beside it.

## Recorded evidence

`loop.mjs` runs three orderings Node documents as fixed (a timeout and an
immediate set inside a `readFile` callback; an immediate that sets another;
timers of 10, 1 and 5 ms), the main-module timeout-against-immediate race in
fresh processes, and eight `pbkdf2` hashes, which run on libuv's thread pool,
with `UV_THREADPOOL_SIZE` 4 and 8. The shared native runner runs it through
its `node` kind; its parser fails if Node ever runs one of the fixed
orderings differently, so every gate run checks them against real Node. The
full run is recorded as `loop.json` with the date, Node version, kernel, CPU
and command.

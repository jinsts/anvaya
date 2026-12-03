# Independent practice

Implement `solve(runtime, requests)` in `starter.ts` before opening
`serve.ts`. A runtime has `cores`, at most `slots` requests in progress at
once (`null` for no limit) and `waitHoldsCore`, whether a request keeps its
core while it waits. Each request has an `arrival` time, `cpu` milliseconds of
work and a `wait` that follows it.

Return each request's finish time. A request takes a slot, then a core for
its CPU time, then waits, keeping its core during the wait only if
`waitHoldsCore`, and finishes, freeing its slot. Slots and cores go first
come, first served (by arrival, then list order), and a CPU phase runs to the
end. Throw a `RangeError` for cores that are not a whole number of at least
1, slots that are not `null` or such a number, or an arrival, CPU time or wait
that is negative or not finite.

The four models are settings of the same runtime: an event loop (1 core, no
slot limit, waits release the core), a blocking loop (the same, but waits
keep the core), a thread pool (N slots on C cores) and goroutines (C cores, no
slot limit).

Run `pnpm lab operating-systems-runtime-internals/concurrency-models`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why a thread pool larger than the number of cores can still help.

## Recorded evidence

`models.mjs` serves eight requests that arrive together, each needing 5 ms of
CPU and then a 50 ms wait, three ways in one Node.js process: one event loop
with the wait as a timer, the same loop with the wait blocking the thread
(`Atomics.wait`), and four worker threads that each block during the wait.
It prints each request's finish time. The shared native runner records
`models.json` through its `node` measurement kind with the date, Node
version, kernel, CPU and command.

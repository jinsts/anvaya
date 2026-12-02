# Independent practice

Implement `solve(resolution, horizon, blocks)` in `starter.ts` before opening
`delay.ts`. An event-loop delay monitor is a timer due `resolution` ms after
its previous sample; `blocks` are spans `[at, at + ms)` in which the loop runs
synchronous code and cannot fire it.

Return the samples it records: each timer fires when it is due or, if the
loop is busy then, when the block (and any block right after it) ends, is set
again from when it fired, and records the time since the previous sample;
stop when the next one would be due after `horizon`. Also return the
nearest-rank p50 and p99 and the maximum. Throw a `RangeError` for a
resolution that is not positive, a negative horizon, or a block with a
negative start or length.

Run `pnpm lab operating-systems-runtime-internals/blocking-the-loop`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why a monitor with a 10 ms resolution reports about 40 ms for a 30 ms block.

## Recorded evidence

`blocking.mjs` measures event-loop delay with
`perf_hooks.monitorEventLoopDelay` (10 ms resolution) for two seconds each:
idle, with 30 ms of CPU work and short-lived allocations every 100 ms on the
main thread, and with the same work sent to a worker thread. It runs under
`node --trace-gc`; the parser counts each phase's collections per thread
(the main thread's isolate is the one collecting during the inline phase) and
the main thread's longest pause. The shared native runner records
`blocking.json` through its `node` kind with the date, Node version, kernel,
CPU and command.

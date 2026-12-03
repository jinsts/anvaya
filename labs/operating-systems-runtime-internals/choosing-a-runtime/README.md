# Independent practice

Implement `solve(workload, runtime)` in `starter.ts` before opening
`sizing.ts`. A workload has a steady `rate` (requests a second), `cpuMs` of
CPU and `waitMs` of waiting per request, the machine's `cores`, and an
optional `target` share of the cores to plan to use (default 0.7). `runtime`
is `'thread-pool'`, `'virtual-threads'`, `'goroutines'` or `'node'`.

Return the CPU the load needs, `rate × cpuMs / 1000` cores, and the requests
in flight, `rate × (cpuMs + waitMs) / 1000` by Little's law, each rounded to
three decimals; whether the CPU is at most `cores × target`; and the
processes and threads that run requests. A thread pool runs one process with
a thread per request in flight, rounded up, at least 1. Virtual threads and
goroutines run one process with a thread per core. Node.js runs one
single-threaded process per `target` of a core, `CPU / target` rounded up, at
least 1, and fits only if those processes also fit on the cores. Throw a
`RangeError` for a negative or non-finite rate, cpuMs or waitMs, cores that
are not a whole number of at least 1, a target outside (0, 1], or an unknown
runtime.

Run `pnpm lab operating-systems-runtime-internals/choosing-a-runtime`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why the thread pool's size depends on the wait but the goroutines' does not.

## Recorded evidence

`work.go` runs the concurrency-models lesson's load as goroutines: eight
requests arriving together, each a calibrated 5 ms of CPU work and a 50 ms
sleep, with `GOMAXPROCS` 4. The shared native runner builds and runs it
through its `go` kind and records the calibration and the eight finish times
in `work-go.json`, with the date, Go version, kernel, CPU and command.

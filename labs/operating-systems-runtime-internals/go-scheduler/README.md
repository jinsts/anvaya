# Independent practice

Implement `solve(gs, procs, steal)` in `starter.ts` before opening `gmp.ts`.
Each goroutine has a name, the index of the P (processor) whose goroutine
created it, and a whole number of time units of CPU work. `procs` is the
number of Ps, as `GOMAXPROCS` sets it; `steal` (default on) turns work
stealing on or off.

Return each run (goroutine, P, start, end, and the P it was stolen from, or
`null`) in the order runs start, by time and then P, and the finish time.
Every goroutine starts in its creating P's local queue, in list order. At each
moment, idle Ps act in index order: a P with an empty queue takes half,
rounded up, of the waiting goroutines from the front of the longest other
queue (ties to the lowest index), then runs its queue's first goroutine to the
end. Throw a `RangeError` for procs that are not a whole number of at least
1, a goroutine on a P that does not exist, a repeated name, or work that is
not a whole number of at least 1.

Run `pnpm lab operating-systems-runtime-internals/go-scheduler`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why eight
goroutines created on one P still finish in about two goroutines' time on
four Ps.

## Recorded evidence

`sched.go` times one fixed unit of CPU work; eight goroutines doing that work
with `GOMAXPROCS` 1, 2 and 4; and, with `GOMAXPROCS` 1, four of them beside a
goroutine blocked for 300 ms in a `nanosleep` system call, reading the
process's thread count from `/proc/self/status` during the call. The shared
native runner builds and runs it through its `go` kind and records the
results in `sched.json`, with the date, Go version, kernel, CPU and command.

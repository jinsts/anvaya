# Independent practice

Implement `solve(heap, settings, allocated)` in `starter.ts` before opening
`target.ts`. `heap` is the live heap after the last cycle and the roots
(goroutine stacks and global pointers), in MB. `settings` holds `gogc`, a
percentage or `'off'`; an optional memory `limit` in MB; and `other`, the
runtime's memory besides the heap, which counts against the limit (default 0).

Return the heap target, which setting bounds it (`'gogc'`, `'limit'` or
`'none'`), the headroom (target minus live, at least 0) and how many whole
cycles allocating `allocated` MB takes. The GOGC target is
live + (live + roots) × GOGC / 100, or none when GOGC is `'off'`; the limit
allows a heap of `limit - other`; the lower applies, `'gogc'` on a tie. Cycles
are `allocated / headroom` rounded down: 0 when the headroom is unbounded, and
`null` when a limit leaves no headroom and there is something to allocate.
Throw a `RangeError` for a negative or non-finite live, roots, other or
allocated, a GOGC below 0 that is not `'off'`, or a limit not above 0.

Run `pnpm lab operating-systems-runtime-internals/go-gc`. The attempt throws
until you implement it; the ordinary quality gate checks the reference against
the same contracts. Before opening the reference, explain why doubling GOGC
roughly halves the number of collections but not the live heap.

## Recorded evidence

`alloc.go` keeps 20 MB live and allocates 400 MB of short-lived 64 KB
buffers, with some work between allocations. The shared native runner runs it
through its `go` kind three times with `GODEBUG=gctrace=1`: `GOGC=100`,
`GOGC=200`, and `GOGC=off` with `GOMEMLIMIT=40MiB`. Its parser reads one
gctrace line per cycle from standard error (heap at start, end and live, the
goal, stacks and globals) and the program's own cycle count, and records them
in `gogc100.json`, `gogc200.json` and `limit40.json` with the date, Go version,
kernel, CPU and command. Before it reads its count, the program lets a cycle
that is still running finish and then turns the collector off: otherwise main
could return while the runtime was printing the last line and cut it short.
The parser rejects a malformed line, or a count that differs from the number
of lines. The runner removes any `GOGC`, `GOMEMLIMIT`,
`GODEBUG` or `GOMAXPROCS` inherited from the shell.

`escape.txt` is the compiler's escape-analysis report for `escape.go`
(`go build -gcflags=-m`), a deterministic artifact the gate checks for drift.

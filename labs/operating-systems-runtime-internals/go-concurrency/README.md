# Independent practice

Implement `solve(trace, caps)` in `starter.ts` before opening `hb.ts`. A trace
is one execution: operations in the order they ran, each naming its goroutine
`g` (goroutine 0 runs from the start) and one of `read` or `write` of a
variable `x`; `go` with the `child` it starts; `send`, `recv` or `close` on a
channel `ch`; or `lock` or `unlock` of a mutex `m`. `caps` gives channel
capacities (default 0, unbuffered).

Return the data races as pairs of trace indices `[earlier, later]`, sorted.
Happens before is the transitive closure of: each goroutine's operations in
trace order; a go statement before the first operation of the goroutine it
starts; the kth send on a channel before the kth receive; the kth receive
before the (k+C)th send, for capacity C; a close before a receive that has
no send of its own and comes after the close; each unlock of a mutex before
the next lock. Two accesses to one variable from different goroutines, at
least one a write, race if neither happens before the other. Throw a
`RangeError` for a goroutine that runs before a go statement starts it, one
started twice, an unknown operation, a receive with no send and no earlier
close, a send on or close of a closed channel, a lock of a held mutex, an
unlock of a free one, or a capacity that is not a whole number of at least 0.

Run `pnpm lab operating-systems-runtime-internals/go-concurrency`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why an
unbuffered channel orders what both goroutines did before it, but a buffered
one orders only the sender's.

## Recorded evidence

`race.go` has two goroutines add 1,000 each to a counter three ways: with no
synchronization, under a `sync.Mutex`, and by sending updates to one
goroutine that owns the counter. The shared native runner builds it with
`go build -race` and runs it through its `go` kind, allowing exit status 66,
the race detector's default. Its parser reads each report's accesses (kind,
goroutine, function and `file:line`) from standard error and the final
counts from standard output, and records them in `race.json` with the date,
Go version, kernel, CPU and command.

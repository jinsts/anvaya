# Independent practice

Implement `solve(batches, entries)` in `starter.ts` before opening `ring.ts`.
Each batch is `{ at, ops }`: the tick at which the application submits its
operations with one `io_uring_enter` call, and the operations, each
`{ id, takes }`, completing `takes` ticks after their batch was submitted. A
batch can hold at most `entries` operations, the submission queue's size.

Return `{ order, syscalls, peakInFlight, finished }`: the operation ids in the
order their completions are posted (by completion tick, ties in submission
order), the number of `io_uring_enter` calls (batches that hold operations),
the most operations in flight at once, and the tick the last one completes (0
if none). Throw a `RangeError` for entries that are not a positive whole
number, a batch larger than `entries`, a repeated id, a `takes` that is not a
whole number from 1, or a batch at an earlier tick than the one before.

Run `pnpm lab operating-systems-runtime-internals/io-uring`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why the
model's tie rule is a choice the real interface does not promise.

## Recorded evidence

`ring.c` uses io_uring through its raw system calls, without liburing: it
sets up a ring of 8 submission entries, queues four reads of a 16 KiB file and
a no-op, submits all five with one `io_uring_enter` that waits for five
completions, reads the completion queue, and then fills the submission queue
to show it holds 8 entries. If the kernel refuses io_uring, it prints one
`unavailable` line instead. The shared native runner
(`../native/registry.ts`) records `ring.json` with its date, compiler,
kernel, CPU and command; `ring.test.ts` checks what the lesson says about it.

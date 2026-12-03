# Independent practice

Implement `solve(events)` in `starter.ts` before opening `mutex.ts`. Each
event is `{ thread, op }` with `op` either `'lock'` or `'unlock'`, in the
order they happen. Run them through a mutex built on one futex word:

- word 0: unlocked; 1: locked, no waiter; 2: locked, waiters possible.
- `lock`: if the word is 0, set it to 1 (a fast path, no system call).
  Otherwise set it to 2 and call futex wait: the thread sleeps.
- `unlock`: if the word is 1, set it to 0 (a fast path). If it is 2, call
  futex wake. When a thread is asleep, the one that has slept longest wakes,
  takes the lock and leaves the word at 2; when none is, the word becomes 0.

Return the final `{ word, holder, waiting, futexWaits, futexWakes, fastPaths }`,
with `waiting` longest-sleeping first. Throw a `RangeError` for an event by a
sleeping thread, a lock by the thread that holds the mutex, an unlock by a
thread that does not, or an empty thread name, and a `TypeError` for an
unknown op.

Run `pnpm lab operating-systems-runtime-internals/mutexes`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why the
last unlock after a contended period calls futex wake even when nobody is
asleep.

## Recorded evidence

`contend.c` starts 1, 2, 4 or 8 threads together at a barrier, in an order
that rotates each round, and each locks one pthread mutex, adds 1 to a shared
counter and unlocks, 200,000 times. It checks the counter and reads the
process's context switches with `getrusage`. The shared native runner
(`../native/registry.ts`) records `contend.json` (15 rounds) with its date,
compiler, kernel, CPU and command, and `futex-1.json` and `futex-4.json`, the
futex calls `strace -f -c -e trace=futex` counted for a smaller run with one
thread and with four. Timings carry no thresholds; `mutex.test.ts` checks
only the relationships the lesson states.

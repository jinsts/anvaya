# Independent practice

Implement `solve(load)` in `starter.ts` before opening `quota.ts`. `load`
gives a group's CPU quota per period in milliseconds (`null` for no limit),
the period length, the number of threads that run at once (each on its own
CPU) and the total CPU time the work needs, shared evenly by the threads.
Periods start when the threads do.

Return, period by period, how long the threads ran and how long they were
throttled (a period in which the work finishes has no throttled time), and
the wall time at which the last thread finished. Throw a `RangeError` for
fewer than one thread or a fractional count, a period or quota that is not
positive, or negative work.

Run `pnpm lab operating-systems-runtime-internals/cgroups-cpu`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why four
threads limited to one CPU can wait longer in one stretch than one thread
limited to half a CPU.

## Recorded evidence

`throttle.c` makes a child of its cgroup in the cgroup v1 `cpu` controller,
moves itself in, and for each case sets `cpu.cfs_period_us` and
`cpu.cfs_quota_us`, runs CPU-bound threads until each has used its share of
CPU time, and prints the wall time and the change in `cpu.stat`'s
`nr_periods`, `nr_throttled` and `throttled_time`. Making a cgroup needs root
(or a delegated cgroup), so it ran as root; as an ordinary user, or where
there is no v1 `cpu` controller, it prints one `unavailable` line. It removes
its cgroup before exiting. The shared native runner (`../native/registry.ts`)
records `throttle.json` with its date, compiler, kernel, CPU and command.

`docker-cpus.sh` is owner-run: it starts a throwaway Alpine container with
`--cpus 0.5`, records the quota and period its cgroup holds, spins for about
two seconds and records `cpu.stat` before and after. It refuses with a message
when Docker or its daemon is missing, which `quota.test.ts` checks; the lesson
shows none of its output.

# Independent practice

Implement `solve(limits, steps)` in `starter.ts` before opening `charge.ts`.
`limits` gives a cgroup's `memory.max` and `memory.high` in MiB (`high` may be
`null`); `steps` are allocations in order, each some MiB of anonymous memory
(`anon`) or page cache (`file`).

Charge each step. If usage is now over max, reclaim page cache down to max;
if that is not enough, the process is OOM-killed and no later step happens.
Then, if usage is over high, reclaim page cache down to high; if that is not
enough, the group is throttled. Usage equal to a limit is not over it. Return,
per step, `ok`, `reclaimed`, `throttled` or `killed` with the anonymous and
cache MiB after it; the `memory.events` counts `high`, `max` and `oomKill`;
and the status a shell would report, 0 or 137. Throw a `RangeError` for a max
that is not positive, a high that is not positive or above max, a step that is
not positive, or an unknown kind.

Run `pnpm lab operating-systems-runtime-internals/memory-limits`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
program that reads large files rarely hits the OOM killer and one that
caches data in its heap can.

## Recorded evidence

`oom.c` makes two cgroups in the cgroup v1 `memory` controller, each with
`memory.limit_in_bytes` of 64 MiB, and forks a child into each: one writes
192 MiB to a file, the other touches anonymous memory 8 MiB at a time, writing
each completed step unbuffered so the last survives a kill. The parent reports
how each child ended (signal, and the shell's 128 + signal status) and the
cgroup's `memory.failcnt`, `memory.max_usage_in_bytes` and `oom_kill` count.
Making a cgroup needs root, so it ran as root; as an ordinary user, or without
a v1 `memory` controller, it prints one `unavailable` line. It removes its
cgroups and file before exiting. The shared native runner
(`../native/registry.ts`) records `oom.json` with its date, compiler, kernel,
CPU and command.

`docker-oom.sh` is owner-run: it starts a throwaway Alpine container with
`--memory 64m` and no extra swap whose shell grows a variable until it is
killed, and records the limit, the exit status and whether Docker reports the
container as OOM-killed. It refuses with a message when Docker or its daemon
is missing, which `charge.test.ts` checks; the lesson shows none of its
output.

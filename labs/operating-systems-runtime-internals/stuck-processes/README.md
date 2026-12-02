# Independent practice

Implement `solve(evidence)` in `starter.ts` before opening `diagnose.ts`.
`evidence` is what `/proc` shows about one task: its state letter, the CPU
clock ticks it gained over a short sample, its `wchan`, and the system call
it is blocked in (a name, `running` or `none`).

Return a diagnosis: `zombie` for Z; `stopped` for T; for R, `cpu-spin` if it
gained CPU, else `cpu-starved`. In S or D: `lock-wait` for `futex` (the call,
or a `wchan` containing "futex"); `waiting-for-child` for `wait4`, `waitid`
or `vfork`; `blocked-io` for I/O calls (reads, writes, receives and sends,
`accept`, `connect`, `poll`, `select`, `epoll_wait`, `io_uring_enter`,
`fsync`, `fdatasync`, `openat` and their variants); `sleeping` for
`nanosleep` or `clock_nanosleep`; otherwise `blocked-io` in D and `unknown` in
S. Throw a `RangeError` for an unknown state or CPU ticks that are negative or
fractional.

Run `pnpm lab operating-systems-runtime-internals/stuck-processes`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why R with no CPU gained means something different from R with CPU gained.

## Recorded evidence

`stuck.c` starts five processes stuck in different ways, a spinning loop, a
`read` from a pipe nobody writes, a `pthread_mutex_lock` on a mutex another
thread holds, a parent inside `vfork` while its child sleeps, and an unreaped
zombie, and reads each from outside: the state letter and CPU ticks over
200 ms from `/proc/<pid>/stat`, `/proc/<pid>/wchan`, and the blocked call
from `/proc/<pid>/syscall`, which needs no root for one's own children. The
`wchan` names come from this kernel and can differ on another, so it is a
measurement, not a drift-checked artifact. The shared native runner
(`../native/registry.ts`) records `stuck.json` with its date, compiler,
kernel, CPU and command.

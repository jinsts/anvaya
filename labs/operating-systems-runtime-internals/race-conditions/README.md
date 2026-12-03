# Independent practice

Implement `solve(program)` in `starter.ts` before opening `race.ts`.
`program` is `{ shared, threads }`: the shared variables' starting values,
and each thread's steps. Each thread has private registers that start at 0.
Steps are:

- `{ op: 'load', reg, var }`: copy a shared variable into a register;
- `{ op: 'store', var, reg }`: copy a register into a shared variable;
- `{ op: 'write', var, value }`: set a shared variable to a constant;
- `{ op: 'add', reg, value }`: add a constant to a register;
- `{ op: 'skipIfLess', reg, value, count }`: skip the next `count` steps when
  the register is below `value`;
- `{ op: 'lock', lock }` and `{ op: 'unlock', lock }`: a thread reaching a
  lock another thread holds waits until it is released.

Run every interleaving: each step is indivisible, and at each point any thread
that can move may take its next step. Return the distinct outcomes, sorted:
each is `name=value` for every shared variable in name order, joined by
spaces, or `stuck` when no thread can move before all have finished.

Throw a `RangeError` for a program with no threads or more than 24 steps in
all, a shared variable that does not exist, an unlock of a lock the thread
does not hold, a lock the thread already holds, or a skip past the end of a
thread; throw a `TypeError` for an unknown step.

Run `pnpm lab operating-systems-runtime-internals/race-conditions`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why the number of schedules says nothing about how often an outcome happens on
a real machine.

## Recorded evidence

`booking.c` runs the lesson's booking on real threads: two threads pinned to
two CPUs, released together by a barrier, each check the shared seat count
and, if a seat is left, write back one fewer. Every shared access is a
relaxed C atomic, so there is no data race in C's sense. Three variants
rotate in blocks of 1,000 trials: acting right after the check, spinning
2,000 empty iterations between check and act, and doing that under a mutex.
It counts oversold trials and times nothing. The shared native runner
(`../native/registry.ts`) records `booking.json` with its date, compiler,
kernel, CPU and command; `race.test.ts` checks the relationships the lesson
states.

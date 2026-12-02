# Independent practice

Implement `solve(readings)` in `starter.ts` before opening `use.ts`. Each
reading names a resource and gives its utilization in each interval (0 to 1),
its saturation (extra work waiting, such as queue length beyond capacity)
and its error count, in the order of your checklist.

For each resource return its average and peak utilization and a verdict, the
first that applies of: `errors` (any errors), `saturated` (saturation above
zero), `busy` (a peak of 100%), `high` (a peak of 70% or more), `ok`. Also
return the first resource whose verdict is not `ok`, or `null`. Throw a
`RangeError` for a missing or repeated name, no utilization samples, a sample
outside 0 to 1, or negative saturation or errors.

Run `pnpm lab operating-systems-runtime-internals/use-method`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why the
peak and not the average decides `busy`.

## Recorded evidence

`use.c` reads the CPU's utilization from `/proc/stat`, its run queue from
`/proc/stat`'s `procs_running` (sampled every 20 ms, counting running and
waiting threads and the sampler itself) and its pressure from
`/proc/pressure/cpu`'s `some` total, at idle, with half as many spinning
threads as CPUs, and with twice as many, over a two-second window each. CPU
errors have no counter here and are not read. The shared native runner
(`../native/registry.ts`) records `use.json` with its date, compiler,
kernel, CPU and command; `use.test.ts` turns each phase into a reading, with
saturation as runnable threads beyond the CPU count.

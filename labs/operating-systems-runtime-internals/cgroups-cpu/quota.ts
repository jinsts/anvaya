// CPU-bound work under a CFS bandwidth quota, period by period.
//
// Assumptions, from the kernel's CFS bandwidth control page: within each
// period a group may use up to `quota` of CPU time across all its threads;
// once it has, its threads are throttled until the next period refills the
// quota. Here every thread has a CPU of its own, all threads start together
// at the start of a period and need the same CPU time, and the quota is
// spent at the rate of one millisecond per running thread per millisecond.
// Left out: the per-CPU slices the kernel hands quota out in, periods that
// do not line up with the start, burst, other groups competing for the CPUs,
// and ancestors' quotas.

export interface Load {
  /** CPU time the group may use per period, in ms; null means no limit. */
  quota: number | null;
  /** Period length in ms. */
  period: number;
  /** Threads that run at once, each on its own CPU. */
  threads: number;
  /** CPU time needed in total, in ms, shared evenly by the threads. */
  work: number;
}

export interface Period {
  /** Wall time the threads ran in this period, in ms. */
  ran: number;
  /** Wall time they were throttled in this period, in ms. */
  throttled: number;
}

export interface Outcome {
  periods: Period[];
  /** Wall time from the start until the last thread finished, in ms. */
  finish: number;
}

const round = (x: number) => Math.round(x * 1e6) / 1e6;

export function throttle(load: Load): Outcome {
  const { quota, period, threads, work } = load;
  if (!Number.isInteger(threads) || threads < 1)
    throw new RangeError('threads must be a whole number of at least 1');
  if (!(period > 0)) throw new RangeError('period must be positive');
  if (quota !== null && !(quota > 0))
    throw new RangeError('quota must be positive or null');
  if (!(work >= 0)) throw new RangeError('work must not be negative');
  // Each thread's remaining CPU time, which is also the wall time it needs.
  let left = work / threads;
  const perPeriod = quota === null ? Infinity : quota / threads;
  const periods: Period[] = [];
  let elapsed = 0;
  while (left > 1e-9) {
    const ran = Math.min(left, perPeriod, period);
    left -= ran;
    const throttled = left > 1e-9 && ran < period ? period - ran : 0;
    periods.push({ ran: round(ran), throttled: round(throttled) });
    elapsed += left > 1e-9 ? period : ran;
  }
  return { periods, finish: round(elapsed) };
}

/** One thread with 200 ms of work, limited to half a CPU. */
export const EXAMPLE: Load = { quota: 50, period: 100, threads: 1, work: 200 };

export function throttleExample(): string {
  const out = throttle(EXAMPLE);
  const rows = out.periods.map(
    (p, i) => `period ${i + 1}: ran ${p.ran} ms, throttled ${p.throttled} ms`,
  );
  return [...rows, `finished at ${out.finish} ms`].join('\n');
}

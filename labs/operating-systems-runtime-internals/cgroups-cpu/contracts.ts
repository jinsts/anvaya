import { expect, it } from 'vitest';
import type { Load, Outcome } from './quota';
// solve(load) returns, period by period, how long the threads ran and how
// long they were throttled, and the wall time at which they finished. The
// group may use `quota` ms of CPU per `period` ms across all its threads
// (null: no limit); each thread has its own CPU and needs work / threads ms;
// periods start when the threads do. A period in which the work finishes
// has no throttled time. Throw a RangeError for fewer than one thread or a
// fractional count, a period or quota that is not positive, or negative
// work.
const run = (
  quota: number | null,
  period: number,
  threads: number,
  work: number,
) => ({ quota, period, threads, work }) satisfies Load;

export function contracts(solve: (load: Load) => Outcome) {
  it('unseen case 1: no limit, one thread', () =>
    expect(solve(run(null, 100, 1, 30))).toEqual({
      periods: [{ ran: 30, throttled: 0 }],
      finish: 30,
    }));
  it('unseen case 2: a small quota stretches 30 ms of work past a period', () =>
    expect(solve(run(20, 100, 1, 30))).toEqual({
      periods: [
        { ran: 20, throttled: 80 },
        { ran: 10, throttled: 0 },
      ],
      finish: 110,
    }));
  it('unseen case 3: a short period throttles often but briefly', () =>
    expect(solve(run(25, 50, 1, 60))).toEqual({
      periods: [
        { ran: 25, throttled: 25 },
        { ran: 25, throttled: 25 },
        { ran: 10, throttled: 0 },
      ],
      finish: 110,
    }));
  it('unseen case 4: four threads spend one CPU of quota in a quarter period', () =>
    expect(solve(run(100, 100, 4, 200))).toEqual({
      periods: [
        { ran: 25, throttled: 75 },
        { ran: 25, throttled: 0 },
      ],
      finish: 125,
    }));
  it('unseen case 5: a quota above the threads’ demand never throttles', () =>
    expect(solve(run(400, 100, 2, 300))).toEqual({
      periods: [
        { ran: 100, throttled: 0 },
        { ran: 50, throttled: 0 },
      ],
      finish: 150,
    }));
  it('unseen case 6: work that exactly uses the quota is not throttled', () =>
    expect(solve(run(50, 100, 1, 50))).toEqual({
      periods: [{ ran: 50, throttled: 0 }],
      finish: 50,
    }));
  it('unseen case 7: no work finishes at once', () =>
    expect(solve(run(10, 100, 3, 0))).toEqual({ periods: [], finish: 0 }));
  it('unseen case 8: refuses a thread count that is not a whole number of at least 1', () => {
    expect(() => solve(run(10, 100, 0, 5))).toThrow(RangeError);
    expect(() => solve(run(10, 100, 1.5, 5))).toThrow(/threads/);
  });
  it('unseen case 9: refuses a quota or period that is not positive, and negative work', () => {
    expect(() => solve(run(0, 100, 1, 5))).toThrow(/quota/);
    expect(() => solve(run(10, -1, 1, 5))).toThrow(/period/);
    expect(() => solve(run(10, 100, 1, -5))).toThrow(/work/);
  });
}

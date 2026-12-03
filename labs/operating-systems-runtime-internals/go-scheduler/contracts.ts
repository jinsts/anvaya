import { expect, it } from 'vitest';
import type { G, Run } from './gmp';
// solve(gs, procs, steal) runs goroutines on Ps and returns each run (its
// goroutine, P, start, end, and the P it was stolen from or null) in the
// order runs start (by time, then P), and the finish time. Each goroutine
// starts in the local queue of the P that created it, in list order. At each
// moment, idle Ps act in index order: a P with an empty queue (if stealing
// is on) takes half, rounded up, of the waiting goroutines from the front of
// the longest other queue (ties to the lowest index); then it runs its
// queue's first goroutine to the end. Throw a RangeError for procs that are
// not a whole number of at least 1, a goroutine on a P that does not exist,
// a repeated name, or work that is not a whole number of at least 1.
type Solve = (
  gs: G[],
  procs: number,
  steal?: boolean,
) => { runs: Run[]; finish: number };
const g = (name: string, p: number, work: number): G => ({ name, p, work });
const r = (
  gName: string,
  p: number,
  start: number,
  end: number,
  stolenFrom: number | null = null,
): Run => ({
  g: gName,
  p,
  start,
  end,
  stolenFrom,
});
const pick = (x: { runs: Run[]; finish: number }) => ({
  runs: x.runs,
  finish: x.finish,
});

export function contracts(solve: Solve) {
  it('unseen case 1: one P runs its queue in order', () =>
    expect(pick(solve([g('a', 0, 2), g('b', 0, 3), g('c', 0, 1)], 1))).toEqual({
      runs: [r('a', 0, 0, 2), r('b', 0, 2, 5), r('c', 0, 5, 6)],
      finish: 6,
    }));
  it('unseen case 2: without stealing, a second P stays idle', () =>
    expect(
      solve([g('a', 0, 1), g('b', 0, 1), g('c', 0, 1)], 2, false).finish,
    ).toBe(3));
  it('unseen case 3: an idle P steals half of the waiting goroutines', () =>
    expect(
      pick(solve([g('a', 0, 1), g('b', 0, 1), g('c', 0, 1), g('d', 0, 1)], 2)),
    ).toEqual({
      runs: [
        r('a', 0, 0, 1),
        r('b', 1, 0, 1, 0),
        r('d', 0, 1, 2),
        r('c', 1, 1, 2, 0),
      ],
      finish: 2,
    }));
  it('unseen case 4: half of one waiting goroutine rounds up to one', () =>
    expect(solve([g('a', 0, 4), g('b', 0, 1)], 2).runs).toEqual([
      r('a', 0, 0, 4),
      r('b', 1, 0, 1, 0),
    ]));
  it('unseen case 5: equal queues: the lowest-numbered victim', () =>
    expect(
      solve([g('a', 0, 2), g('b', 0, 2), g('c', 1, 2), g('d', 1, 2)], 3).runs,
    ).toEqual([
      r('a', 0, 0, 2),
      r('c', 1, 0, 2),
      r('b', 2, 0, 2, 0),
      r('d', 0, 2, 4, 1),
    ]));
  it('unseen case 6: a P with its own work does not steal', () =>
    expect(solve([g('a', 0, 2), g('b', 1, 1), g('c', 1, 1)], 2).runs).toEqual([
      r('a', 0, 0, 2),
      r('b', 1, 0, 1),
      r('c', 1, 1, 2),
    ]));
  it('unseen case 7: a P that frees up later steals then', () =>
    expect(
      pick(solve([g('a', 0, 1), g('b', 1, 3), g('c', 1, 2), g('d', 1, 2)], 2)),
    ).toEqual({
      runs: [
        r('a', 0, 0, 1),
        r('b', 1, 0, 3),
        r('c', 0, 1, 3, 1),
        r('d', 0, 3, 5, 1),
      ],
      finish: 5,
    }));
  it('unseen case 8: refuses procs that are not whole numbers of at least 1', () => {
    expect(() => solve([], 0)).toThrow(/procs/);
    expect(() => solve([], 2.5)).toThrow(RangeError);
  });
  it('unseen case 9: refuses a missing P, a repeated name and work under 1', () => {
    expect(() => solve([g('a', 2, 1)], 2)).toThrow(RangeError);
    expect(() => solve([g('a', 0, 1), g('a', 1, 1)], 2)).toThrow(/a/);
    expect(() => solve([g('a', 0, 0)], 2)).toThrow(/work/);
  });
}

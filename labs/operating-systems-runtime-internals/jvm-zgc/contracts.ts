import { expect, it } from 'vitest';
import type { ZSummary } from './zgclog';
// solve(lines) reads generational ZGC's -Xlog:gc,gc+phases lines and
// returns its pauses in order (GC number; generation young for "y:" or "Y:",
// old for "O:"; kind mark-start, mark-end or relocate-start; ms), the
// number of minor and major collections (counted on the line that ends each,
// with "->"), the nearest-rank p99, the maximum and total pause, and the
// total time of concurrent phases. Other lines are ignored. Throw a
// RangeError for a gc line with a pause of an unknown kind.
const P = (gc: number, g: string, what: string, ms: string) =>
  `[1.000s][info][gc,phases] GC(${gc}) ${g}: ${what} ${ms}ms`;
const minor = (gc: number) =>
  `[1.010s][info][gc      ] GC(${gc}) Minor Collection (Allocation Rate) 50M(78%)->25M(39%) 0.010s`;

export function contracts(solve: (lines: string[]) => ZSummary) {
  it('unseen case 1: one minor collection and its three pauses', () =>
    expect(
      solve([
        P(4, 'y', 'Pause Mark Start', '0.020'),
        P(4, 'y', 'Pause Mark End', '0.010'),
        P(4, 'y', 'Pause Relocate Start', '0.030'),
        minor(4),
      ]),
    ).toEqual({
      pauses: [
        { gc: 4, generation: 'young', kind: 'mark-start', ms: 0.02 },
        { gc: 4, generation: 'young', kind: 'mark-end', ms: 0.01 },
        { gc: 4, generation: 'young', kind: 'relocate-start', ms: 0.03 },
      ],
      minor: 1,
      major: 0,
      maxMs: 0.03,
      p99Ms: 0.03,
      totalMs: 0.06,
      concurrentMs: 0,
    }));
  it('unseen case 2: Y and O tell a major collection’s generations apart', () =>
    expect(
      solve([
        P(1, 'Y', 'Pause Mark Start (Major)', '0.015'),
        P(1, 'O', 'Pause Mark End', '0.012'),
        '[1.2s][info][gc      ] GC(1) Major Collection (Proactive) 40M(62%)->20M(31%) 0.050s',
      ]),
    ).toMatchObject({
      pauses: [
        { gc: 1, generation: 'young', kind: 'mark-start', ms: 0.015 },
        { gc: 1, generation: 'old', kind: 'mark-end', ms: 0.012 },
      ],
      minor: 0,
      major: 1,
    }));
  it('unseen case 3: concurrent phases add up, and are not pauses', () => {
    const s = solve([
      P(2, 'y', 'Concurrent Mark', '4.096'),
      P(2, 'y', 'Concurrent Relocate', '0.904'),
      P(2, 'y', 'Pause Mark End', '0.010'),
    ]);
    expect(s.concurrentMs).toBe(5);
    expect(s.pauses.length).toBe(1);
  });
  it('unseen case 4: a collection is counted once, on its closing line', () =>
    expect(
      solve([
        '[1.000s][info][gc      ] GC(5) Minor Collection (Allocation Rate)',
        minor(5),
      ]).minor,
    ).toBe(1));
  it('unseen case 5: the nearest-rank p99 of three pauses is the longest', () =>
    expect(
      solve([
        P(0, 'y', 'Pause Mark Start', '0.010'),
        P(0, 'y', 'Pause Mark End', '0.050'),
        P(0, 'y', 'Pause Relocate Start', '0.020'),
      ]).p99Ms,
    ).toBe(0.05));
  it('unseen case 6: other lines are ignored', () =>
    expect(
      solve([
        '[0.005s][info][gc,init] Using The Z Garbage Collector',
        '[0.010s][info][gc,phases] GC(0) y: Young Generation',
        'requests,100',
      ]).pauses,
    ).toEqual([]));
  it('unseen case 7: no lines, all zero', () =>
    expect(solve([])).toEqual({
      pauses: [],
      minor: 0,
      major: 0,
      maxMs: 0,
      p99Ms: 0,
      totalMs: 0,
      concurrentMs: 0,
    }));
  it('unseen case 8: the total pause is exact to three places', () =>
    expect(
      solve([
        P(0, 'y', 'Pause Mark Start', '0.001'),
        P(0, 'y', 'Pause Mark End', '0.002'),
      ]).totalMs,
    ).toBe(0.003));
  it('unseen case 9: refuses a pause of a kind it does not know', () =>
    expect(() => solve([P(0, 'y', 'Pause Sweep', '0.010')])).toThrow(
      RangeError,
    ));
}

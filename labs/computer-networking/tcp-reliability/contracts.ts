import { expect, it } from 'vitest';
type TimerEvent = number | { repeated: number } | 'timeout';
interface Estimate {
  srtt: number | null;
  rttvar: number | null;
  rto: number;
}
type Solve = (events: TimerEvent[], minimum: number) => Estimate[];

export function contracts(solve: Solve): void {
  const near = (events: TimerEvent[], minimum: number, want: number[][]) => {
    const got = solve(events, minimum);
    expect(got).toHaveLength(events.length);
    got.forEach((e, i) => {
      const [srtt, rttvar, rto] = want[i]!;
      expect(e.srtt, `srtt after ${i + 1}`).toBeCloseTo(srtt!, 6);
      expect(e.rttvar, `rttvar after ${i + 1}`).toBeCloseTo(rttvar!, 6);
      expect(e.rto, `rto after ${i + 1}`).toBeCloseTo(rto!, 6);
    });
  };
  it('unseen case 1', () => {
    near([640], 200, [[640, 320, 1920]]);
    expect(solve([], 200)).toEqual([]);
  });
  it('unseen case 2', () =>
    // The variation is computed before the average moves.
    near([400, 480, 320], 200, [
      [400, 200, 1200],
      [410, 170, 1090],
      [398.75, 150, 998.75],
    ]));
  it('unseen case 3', () =>
    // Small round trips meet the minimum.
    near([24, 24], 1000, [
      [24, 12, 1000],
      [24, 9, 1000],
    ]));
  it('unseen case 4', () =>
    // The ACK of a repeated segment teaches nothing.
    near([200, { repeated: 3 }, { repeated: 5000 }], 200, [
      [200, 100, 600],
      [200, 100, 600],
      [200, 100, 600],
    ]));
  it('unseen case 5', () =>
    // Backing off changes only the timeout, and a sample ends it.
    near([200, 'timeout', 'timeout', { repeated: 900 }, 200], 200, [
      [200, 100, 600],
      [200, 100, 1200],
      [200, 100, 2400],
      [200, 100, 2400],
      [200, 75, 500],
    ]));
  it('unseen case 6', () => {
    // No sample yet: one second, doubled each time, and never over a minute.
    const got = solve(Array<TimerEvent>(8).fill('timeout'), 200);
    expect(got.map((e) => e.rto)).toEqual([
      2000, 4000, 8000, 16000, 32000, 60000, 60000, 60000,
    ]);
    expect(got.every((e) => e.srtt === null && e.rttvar === null)).toBe(true);
  });
  it('unseen case 7', () => {
    // A perfectly steady path: the timeout stays at least 1 ms above it.
    const got = solve(Array<TimerEvent>(200).fill(500), 200).at(-1)!;
    expect(got.srtt).toBeCloseTo(500, 6);
    expect(got.rto).toBeCloseTo(501, 6);
  });
  it('unseen case 8', () => {
    for (const bad of [0, -5, Number.NaN, Infinity])
      expect(() => solve([100, bad], 200)).toThrow(RangeError);
  });
}

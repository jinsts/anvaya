import { expect, it } from 'vitest';
type RoundEvent = 'acked' | 'loss' | 'timeout';
interface Congestion {
  cwnd: number;
  ssthresh: number | null;
}
type Solve = (events: RoundEvent[], initial: number) => Congestion[];

export function contracts(solve: Solve): void {
  const run = (initial: number, ...events: RoundEvent[]) =>
    solve(events, initial).map((s) => [s.cwnd, s.ssthresh]);
  it('unseen case 1', () => {
    // Without a loss there is no threshold.
    expect(run(3, 'acked', 'acked', 'acked', 'acked')).toEqual([
      [6, null],
      [12, null],
      [24, null],
      [48, null],
    ]);
    expect(solve([], 10)).toEqual([]);
  });
  it('unseen case 2', () =>
    // Half of an odd window, and then one segment per round trip.
    expect(run(25, 'loss', 'acked', 'acked')).toEqual([
      [12, 12],
      [13, 12],
      [14, 12],
    ]));
  it('unseen case 3', () =>
    // Slow start stops at the threshold, not at the next power of two.
    expect(
      run(26, 'timeout', 'acked', 'acked', 'acked', 'acked', 'acked'),
    ).toEqual([
      [1, 13],
      [2, 13],
      [4, 13],
      [8, 13],
      [13, 13],
      [14, 13],
    ]));
  it('unseen case 4', () =>
    // Two losses in a row halve twice.
    expect(run(100, 'loss', 'loss', 'acked')).toEqual([
      [50, 50],
      [25, 25],
      [26, 25],
    ]));
  it('unseen case 5', () =>
    // A repeated segment that times out again keeps the threshold.
    expect(run(60, 'timeout', 'timeout', 'timeout', 'acked')).toEqual([
      [1, 30],
      [1, 30],
      [1, 30],
      [2, 30],
    ]));
  it('unseen case 6', () =>
    // After an answer, the next timeout is a new event.
    expect(run(60, 'timeout', 'acked', 'acked', 'timeout')).toEqual([
      [1, 30],
      [2, 30],
      [4, 30],
      [1, 2],
    ]));
  it('unseen case 7', () =>
    // Small windows: the threshold is never less than two segments.
    expect(run(1, 'loss', 'timeout', 'acked', 'acked')).toEqual([
      [2, 2],
      [1, 2],
      [2, 2],
      [3, 2],
    ]));
  it('unseen case 8', () => {
    for (const initial of [0, -1, 2.5, Number.NaN])
      expect(() => solve(['acked'], initial)).toThrow(RangeError);
  });
}

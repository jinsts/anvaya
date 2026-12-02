import { expect, it } from 'vitest';
import type { Check, Reading } from './use';
// solve(readings) checks each resource in order: its average and peak
// utilization, and a verdict, the first that applies of: errors (any errors),
// saturated (saturation above zero), busy (a peak of 100%), high (a peak of
// 70% or more), ok. It also returns the first resource whose verdict is not
// ok, or null. Throw a RangeError for a missing or repeated name, no
// utilization samples, a sample outside 0 to 1, or negative saturation or
// errors.
const r = (
  resource: string,
  utilization: number[],
  saturation = 0,
  errors = 0,
): Reading => ({ resource, utilization, saturation, errors });
type Solve = (readings: Reading[]) => { checks: Check[]; first: string | null };
const verdicts = (out: ReturnType<Solve>) => out.checks.map((c) => c.verdict);

export function contracts(solve: Solve) {
  it('unseen case 1: low readings everywhere find nothing', () =>
    expect(solve([r('cpu', [0.3, 0.5]), r('disk', [0.1])])).toEqual({
      checks: [
        { resource: 'cpu', average: 0.4, peak: 0.5, verdict: 'ok' },
        { resource: 'disk', average: 0.1, peak: 0.1, verdict: 'ok' },
      ],
      first: null,
    }));
  it('unseen case 2: errors come before saturation and utilization', () =>
    expect(verdicts(solve([r('nic', [1], 2, 1)]))).toEqual(['errors']));
  it('unseen case 3: any saturation counts, even at low utilization', () =>
    expect(verdicts(solve([r('cpu', [0.4], 0.5)]))).toEqual(['saturated']));
  it('unseen case 4: a burst to 100% is busy although the average is low', () =>
    expect(solve([r('disk', [0.2, 0.2, 1, 0.2])]).checks[0]).toEqual({
      resource: 'disk',
      average: 0.4,
      peak: 1,
      verdict: 'busy',
    }));
  it('unseen case 5: 70% is high, just under it is ok', () =>
    expect(verdicts(solve([r('a', [0.7]), r('b', [0.69])]))).toEqual([
      'high',
      'ok',
    ]));
  it('unseen case 6: the first problem in checklist order, not the most severe', () =>
    expect(
      solve([r('cpu', [0.2]), r('memory', [0.75]), r('disk', [0.4], 0, 4)])
        .first,
    ).toBe('memory'));
  it('unseen case 7: the average is exact to six places', () =>
    expect(solve([r('cpu', [0.1, 0.2])]).checks[0]!.average).toBe(0.15));
  it('unseen case 8: refuses samples outside 0 to 1, none at all, or negative counts', () => {
    expect(() => solve([r('cpu', [1.2])])).toThrow(/utilization/);
    expect(() => solve([r('cpu', [])])).toThrow(RangeError);
    expect(() => solve([r('cpu', [0.5], -1)])).toThrow(/saturation/);
    expect(() => solve([r('cpu', [0.5], 0, -2)])).toThrow(/errors/);
  });
  it('unseen case 9: refuses a missing or repeated resource name', () => {
    expect(() => solve([r('', [0.5])])).toThrow(RangeError);
    expect(() => solve([r('cpu', [0.5]), r('cpu', [0.1])])).toThrow(/cpu/);
  });
}

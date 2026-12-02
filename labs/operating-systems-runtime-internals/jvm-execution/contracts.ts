import { expect, it } from 'vitest';
import type { Policy, Segment } from './tiers';
// solve(calls, policy) returns which tier runs each of a method's calls,
// grouped into runs of consecutive calls, and their total cost. A method's
// calls are counted; once it has run `tier3At` calls the next run at tier 3,
// and once it has run `tier4At`, at tier 4. A deoptimization after a listed
// call sends it back to tier 0 and restarts the count. With interpretOnly,
// every call is tier 0. Throw a RangeError for calls that are negative or not
// whole, thresholds that are not whole numbers with 1 <= tier3At < tier4At,
// or a negative cost.
type Solve = (
  calls: number,
  policy: Policy,
) => { segments: Segment[]; cost: number };
const costs = { 0: 10, 3: 4, 4: 1 } as const;
const p = (
  tier3At: number,
  tier4At: number,
  extra: Partial<Policy> = {},
): Policy => ({
  tier3At,
  tier4At,
  cost: { ...costs },
  ...extra,
});
const seg = (first: number, last: number, tier: 0 | 3 | 4): Segment => ({
  first,
  last,
  tier,
});

export function contracts(solve: Solve) {
  it('unseen case 1: below the first threshold everything is interpreted', () =>
    expect(solve(5, p(10, 20))).toEqual({
      segments: [seg(1, 5, 0)],
      cost: 50,
    }));
  it('unseen case 2: the call after each threshold runs at the next tier', () =>
    expect(solve(6, p(3, 5)).segments).toEqual([
      seg(1, 3, 0),
      seg(4, 5, 3),
      seg(6, 6, 4),
    ]));
  it('unseen case 3: interpretOnly never compiles', () =>
    expect(solve(6, p(3, 5, { interpretOnly: true })).segments).toEqual([
      seg(1, 6, 0),
    ]));
  it('unseen case 4: a deoptimization restarts the climb from the interpreter', () =>
    expect(solve(8, p(2, 4, { deoptAfter: [5] })).segments).toEqual([
      seg(1, 2, 0),
      seg(3, 4, 3),
      seg(5, 5, 4),
      seg(6, 7, 0),
      seg(8, 8, 3),
    ]));
  it('unseen case 5: the cost adds each call at its tier', () =>
    expect(solve(6, p(3, 5)).cost).toBe(3 * 10 + 2 * 4 + 1));
  it('unseen case 6: no calls cost nothing', () =>
    expect(solve(0, p(3, 5))).toEqual({ segments: [], cost: 0 }));
  it('unseen case 7: two deoptimizations, each restarting the count', () =>
    expect(solve(7, p(1, 2, { deoptAfter: [3, 5] })).segments).toEqual([
      seg(1, 1, 0),
      seg(2, 2, 3),
      seg(3, 3, 4),
      seg(4, 4, 0),
      seg(5, 5, 3),
      seg(6, 6, 0),
      seg(7, 7, 3),
    ]));
  it('unseen case 8: refuses thresholds out of order or below 1', () => {
    expect(() => solve(5, p(5, 5))).toThrow(/threshold/);
    expect(() => solve(5, p(0, 5))).toThrow(RangeError);
  });
  it('unseen case 9: refuses negative or fractional calls and negative costs', () => {
    expect(() => solve(-1, p(3, 5))).toThrow(/calls/);
    expect(() => solve(2.5, p(3, 5))).toThrow(/calls/);
    expect(() => solve(5, { ...p(3, 5), cost: { 0: -1, 3: 1, 4: 1 } })).toThrow(
      /cost/,
    );
  });
}

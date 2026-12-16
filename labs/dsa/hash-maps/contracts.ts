import { expect, it } from 'vitest';
// solve(keys, bucketCount, maxLoad) inserts the keys, in order, into a hash
// table with chaining. Keys are non-negative integers that are their own hash
// codes, so key k belongs in bucket k mod m, where m is the current bucket
// count. A key equal to one already present is skipped. Before adding a new
// key, if size + 1 would exceed maxLoad × m, the table doubles m and reinserts
// every key, visiting old buckets in index order and each chain from its
// start. A new key goes at the end of its chain. It returns the final buckets
// and the number of resizes, and does not mutate its input. A bucket count
// that is not a positive integer, a maximum load that is not a positive
// number, or a key that is not a non-negative integer is refused with a
// RangeError.
type Solve = (
  keys: readonly number[],
  bucketCount: number,
  maxLoad: number,
) => { buckets: number[][]; resizes: number };
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve([3, 7, 11], 4, 1)).toEqual({
      buckets: [[], [], [], [3, 7, 11]],
      resizes: 0,
    }));
  it('unseen case 2', () =>
    expect(solve([1, 2, 3, 4, 5], 4, 1)).toEqual({
      buckets: [[], [1], [2], [3], [4], [5], [], []],
      resizes: 1,
    }));
  it('unseen case 3', () =>
    expect(solve([5, 5, 9, 5], 4, 1)).toEqual({
      buckets: [[], [5, 9], [], []],
      resizes: 0,
    }));
  it('unseen case 4', () =>
    expect(solve([0, 1, 2, 3], 2, 0.5)).toEqual({
      buckets: [[0], [1], [2], [3], [], [], [], []],
      resizes: 2,
    }));
  it('unseen case 5', () =>
    expect(solve([8, 0, 4, 12, 1], 4, 1)).toEqual({
      buckets: [[8, 0], [1], [], [], [4, 12], [], [], []],
      resizes: 1,
    }));
  it('unseen case 6', () =>
    expect(solve([], 1, 1)).toEqual({ buckets: [[]], resizes: 0 }));
  it('unseen case 7', () => {
    const keys = Object.freeze([4, 1]);
    expect(solve(keys, 2, 1).buckets).toEqual([[4], [1]]);
    expect(keys).toEqual([4, 1]);
  });
  it('unseen case 8', () => {
    expect(() => solve([1], 0, 1)).toThrow(RangeError);
    expect(() => solve([1], 1.5, 1)).toThrow(RangeError);
    expect(() => solve([1], 4, 0)).toThrow(RangeError);
    expect(() => solve([1], 4, Number.NaN)).toThrow(RangeError);
  });
  it('unseen case 9', () => {
    expect(() => solve([-1], 4, 1)).toThrow(RangeError);
    expect(() => solve([2.5], 4, 1)).toThrow(RangeError);
  });
}

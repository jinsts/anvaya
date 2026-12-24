import { expect, it } from 'vitest';
// solve(values, target) scans a sorted array from both ends for two different
// indices i < j with values[i] + values[j] = target. It starts with i at the
// first index and j at the last; a sum below the target moves i right, a sum
// above it moves j left, and it stops when the sum matches or i meets j. It
// returns the pair it found (or null) and how many sums it computed, and does
// not mutate its input. Values that are not integers in non-decreasing order,
// or a target that is not an integer, are refused with a RangeError.
type Result = { pair: [number, number] | null; sums: number };
type Solve = (values: readonly number[], target: number) => Result;
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve([1, 2, 3, 4, 6], 6)).toEqual({ pair: [1, 3], sums: 3 }));
  it('unseen case 2', () =>
    expect(solve([1, 3, 5, 7], 2)).toEqual({ pair: null, sums: 3 }));
  it('unseen case 3', () => {
    expect(solve([5, 5], 10)).toEqual({ pair: [0, 1], sums: 1 });
    expect(solve([5], 10)).toEqual({ pair: null, sums: 0 });
    expect(solve([], 0)).toEqual({ pair: null, sums: 0 });
  });
  it('unseen case 4', () =>
    expect(solve([-8, -3, 0, 4, 9], -3)).toEqual({ pair: [1, 2], sums: 4 }));
  it('unseen case 5', () =>
    expect(solve([0, 2, 3, 5, 9], 5)).toEqual({ pair: [0, 3], sums: 2 }));
  it('unseen case 6', () =>
    expect(solve([1, 2, 3, 4, 5, 6, 7, 8], 100)).toEqual({
      pair: null,
      sums: 7,
    }));
  it('unseen case 7', () => {
    const values = Object.freeze([2, 4, 4, 9]);
    expect(solve(values, 8)).toEqual({ pair: [1, 2], sums: 3 });
    expect(values).toEqual([2, 4, 4, 9]);
  });
  it('unseen case 8', () => {
    expect(() => solve([3, 1, 2], 3)).toThrow(RangeError);
    expect(() => solve([1, 1.5, 2], 3)).toThrow(RangeError);
    expect(() => solve([1, 2, 3], Number.NaN)).toThrow(RangeError);
  });
}

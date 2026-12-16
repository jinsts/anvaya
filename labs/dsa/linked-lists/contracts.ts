import { expect, it } from 'vitest';
// solve(values, operations) builds a singly linked list from values behind a
// sentinel node, applies the operations in order and returns the values in
// link order with the total hops and writes. Inserting at position p (0 to
// length) follows p links from the sentinel to the predecessor and sets two
// links; removing at position p (0 to length − 1) follows p links and sets
// one. The input is not mutated. A position outside its range, or one that is
// not an integer, is refused with a RangeError.
type Operation =
  { op: 'insert'; at: number; value: number } | { op: 'remove'; at: number };
type Result = { values: number[]; hops: number; writes: number };
type Solve = (
  values: readonly number[],
  operations: readonly Operation[],
) => Result;
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve([5, 6, 7], [{ op: 'insert', at: 0, value: 4 }])).toEqual({
      values: [4, 5, 6, 7],
      hops: 0,
      writes: 2,
    }));
  it('unseen case 2', () =>
    expect(solve([5, 6, 7], [{ op: 'insert', at: 3, value: 8 }])).toEqual({
      values: [5, 6, 7, 8],
      hops: 3,
      writes: 2,
    }));
  it('unseen case 3', () =>
    expect(
      solve(
        [1, 2, 3],
        [
          { op: 'remove', at: 0 },
          { op: 'remove', at: 1 },
        ],
      ),
    ).toEqual({ values: [2], hops: 1, writes: 2 }));
  it('unseen case 4', () =>
    expect(solve([], [{ op: 'insert', at: 0, value: 9 }])).toEqual({
      values: [9],
      hops: 0,
      writes: 2,
    }));
  it('unseen case 5', () =>
    expect(
      solve(
        [10, 20, 30],
        [
          { op: 'insert', at: 1, value: 15 },
          { op: 'remove', at: 3 },
          { op: 'insert', at: 3, value: 40 },
        ],
      ),
    ).toEqual({ values: [10, 15, 20, 40], hops: 7, writes: 5 }));
  it('unseen case 6', () => {
    const values = Object.freeze([3, 1, 2]);
    const operations = Object.freeze([]);
    expect(solve(values, operations)).toEqual({
      values: [3, 1, 2],
      hops: 0,
      writes: 0,
    });
    expect(values).toEqual([3, 1, 2]);
  });
  it('unseen case 7', () => {
    expect(() => solve([1, 2, 3], [{ op: 'insert', at: 4, value: 0 }])).toThrow(
      RangeError,
    );
    expect(() =>
      solve([1, 2, 3], [{ op: 'insert', at: -1, value: 0 }]),
    ).toThrow(RangeError);
    expect(() =>
      solve([1, 2, 3], [{ op: 'insert', at: 1.5, value: 0 }]),
    ).toThrow(RangeError);
  });
  it('unseen case 8', () => {
    expect(() => solve([], [{ op: 'remove', at: 0 }])).toThrow(RangeError);
    expect(() => solve([1, 2], [{ op: 'remove', at: 2 }])).toThrow(RangeError);
  });
}

import { expect, it } from 'vitest';
// solve(ops, capacity) applies ops, in order, to an empty stack kept in a
// buffer of `capacity` cells. A number pushes that value; 'pop' removes the
// top value and appends it to `popped`. A push onto a full buffer first
// doubles the capacity. A pop that leaves the stack non-empty and at most a
// quarter full (4 × size ≤ capacity) then halves the capacity, rounding down.
// Each resize copies the values the stack holds, and `copies` counts them.
// It returns the popped values, the values left from bottom to top, the
// final capacity and the copies, and does not mutate its input. A pop from an
// empty stack, or a capacity that is not a positive integer, is refused with
// a RangeError.
export type Op = number | 'pop';
type Solve = (
  ops: readonly Op[],
  capacity: number,
) => { popped: number[]; stack: number[]; capacity: number; copies: number };
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve([1, 2, 3], 4)).toEqual({
      popped: [],
      stack: [1, 2, 3],
      capacity: 4,
      copies: 0,
    }));
  it('unseen case 2', () =>
    expect(solve([5, 6, 7, 'pop', 'pop'], 4)).toEqual({
      popped: [7, 6],
      stack: [5],
      capacity: 2,
      copies: 1,
    }));
  it('unseen case 3', () =>
    expect(solve([5, 6, 7], 1)).toEqual({
      popped: [],
      stack: [5, 6, 7],
      capacity: 4,
      copies: 3,
    }));
  it('unseen case 4', () =>
    expect(solve([1, 2, 3, 'pop', 4, 'pop', 5, 'pop'], 2)).toEqual({
      popped: [3, 4, 5],
      stack: [1, 2],
      capacity: 4,
      copies: 2,
    }));
  it('unseen case 5', () =>
    expect(
      solve([1, 2, 3, 4, 5, 6, 7, 8, ...Array<Op>(7).fill('pop')], 1),
    ).toEqual({
      popped: [8, 7, 6, 5, 4, 3, 2],
      stack: [1],
      capacity: 2,
      copies: 10,
    }));
  it('unseen case 6', () => {
    expect(solve([9, 'pop'], 1)).toEqual({
      popped: [9],
      stack: [],
      capacity: 1,
      copies: 0,
    });
    expect(solve([], 3)).toEqual({
      popped: [],
      stack: [],
      capacity: 3,
      copies: 0,
    });
  });
  it('unseen case 7', () => {
    expect(solve([4, 'pop', 6, 'pop', 8], 16)).toEqual({
      popped: [4, 6],
      stack: [8],
      capacity: 16,
      copies: 0,
    });
    expect(solve([4, 5, 'pop'], 16)).toEqual({
      popped: [5],
      stack: [4],
      capacity: 8,
      copies: 1,
    });
  });
  it('unseen case 8', () => {
    const ops = Object.freeze<Op[]>([2, 'pop', 3]);
    expect(solve(ops, 1).stack).toEqual([3]);
    expect(ops).toEqual([2, 'pop', 3]);
  });
  it('unseen case 9', () => {
    expect(() => solve(['pop'], 2)).toThrow(RangeError);
    expect(() => solve([1, 'pop', 'pop'], 2)).toThrow(RangeError);
    expect(() => solve([1], 0)).toThrow(RangeError);
    expect(() => solve([1], 2.5)).toThrow(RangeError);
    expect(() => solve([1], Number.NaN)).toThrow(RangeError);
  });
}

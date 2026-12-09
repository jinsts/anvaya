import { expect, it } from 'vitest';
// solve(values, capacity, index, value) inserts value at index into a dynamic
// array whose buffer has `capacity` cells and holds `values` in order. A full
// buffer first doubles, copying every value into the new one; then each value
// from index onward shifts one place right. It returns the new values, the new
// capacity, and how many values were copied and shifted, and does not mutate
// its input. An index outside 0..length, or a capacity that is not a positive
// integer at least the length, is refused with a RangeError.
type Result = {
  values: number[];
  capacity: number;
  copies: number;
  shifts: number;
};
type Solve = (
  values: readonly number[],
  capacity: number,
  index: number,
  value: number,
) => Result;
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve([5, 6, 7], 4, 0, 4)).toEqual({
      values: [4, 5, 6, 7],
      capacity: 4,
      copies: 0,
      shifts: 3,
    }));
  it('unseen case 2', () =>
    expect(solve([5, 6, 7, 8], 4, 4, 9)).toEqual({
      values: [5, 6, 7, 8, 9],
      capacity: 8,
      copies: 4,
      shifts: 0,
    }));
  it('unseen case 3', () =>
    expect(solve([], 1, 0, 3)).toEqual({
      values: [3],
      capacity: 1,
      copies: 0,
      shifts: 0,
    }));
  it('unseen case 4', () =>
    expect(solve([1], 1, 0, 0)).toEqual({
      values: [0, 1],
      capacity: 2,
      copies: 1,
      shifts: 1,
    }));
  it('unseen case 5', () =>
    expect(solve([1, 2, 3], 3, 1, 9)).toEqual({
      values: [1, 9, 2, 3],
      capacity: 6,
      copies: 3,
      shifts: 2,
    }));
  it('unseen case 6', () => {
    const values = Object.freeze([1, 2, 3]);
    expect(solve(values, 8, 3, 4).values).toEqual([1, 2, 3, 4]);
    expect(values).toEqual([1, 2, 3]);
  });
  it('unseen case 7', () => {
    expect(() => solve([1, 2, 3], 4, 4, 0)).toThrow(RangeError);
    expect(() => solve([1, 2, 3], 4, -1, 0)).toThrow(RangeError);
    expect(() => solve([1, 2, 3], 4, 1.5, 0)).toThrow(RangeError);
  });
  it('unseen case 8', () => {
    expect(() => solve([1, 2, 3], 2, 0, 0)).toThrow(RangeError);
    expect(() => solve([], 0, 0, 0)).toThrow(RangeError);
  });
}

import { expect, it } from 'vitest';
// solve(keys, queries) inserts the keys, in order, into an empty binary search
// tree, then searches it for each query. Insertion follows the search path,
// left for a smaller key and right for a larger one, and attaches the new key
// where the path ends; a key already present is ignored. It returns the keys
// in inorder, the height in edges (−1 when empty) and, for each query, whether
// it was found and how many keys the search compared it with. It does not
// mutate its inputs. A key or query that is not a finite number is refused
// with a TypeError.
type Solve = (
  keys: readonly number[],
  queries: readonly number[],
) => {
  inorder: number[];
  height: number;
  results: { found: boolean; compares: number }[];
};
export function contracts(solve: Solve) {
  it('unseen case 1', () => {
    expect(solve([], [5])).toEqual({
      inorder: [],
      height: -1,
      results: [{ found: false, compares: 0 }],
    });
    expect(solve([8], [8, 3])).toEqual({
      inorder: [8],
      height: 0,
      results: [
        { found: true, compares: 1 },
        { found: false, compares: 1 },
      ],
    });
  });
  it('unseen case 2', () =>
    expect(solve([8, 3, 10, 1, 6, 14], [6, 7, 14, 0])).toEqual({
      inorder: [1, 3, 6, 8, 10, 14],
      height: 2,
      results: [
        { found: true, compares: 3 },
        { found: false, compares: 3 },
        { found: true, compares: 3 },
        { found: false, compares: 3 },
      ],
    }));
  it('unseen case 3', () =>
    expect(solve([1, 2, 3, 4, 5], [5, 6, 1])).toEqual({
      inorder: [1, 2, 3, 4, 5],
      height: 4,
      results: [
        { found: true, compares: 5 },
        { found: false, compares: 5 },
        { found: true, compares: 1 },
      ],
    }));
  it('unseen case 4', () =>
    expect(solve([9, 7, 5, 3], [3, 4])).toEqual({
      inorder: [3, 5, 7, 9],
      height: 3,
      results: [
        { found: true, compares: 4 },
        { found: false, compares: 4 },
      ],
    }));
  it('unseen case 5', () =>
    expect(solve([5, 3, 5, 8, 3], [5, 8])).toEqual({
      inorder: [3, 5, 8],
      height: 1,
      results: [
        { found: true, compares: 1 },
        { found: true, compares: 2 },
      ],
    }));
  it('unseen case 6', () =>
    expect(solve([0, -2.5, 4, -1], [-1, 1])).toEqual({
      inorder: [-2.5, -1, 0, 4],
      height: 2,
      results: [
        { found: true, compares: 3 },
        { found: false, compares: 2 },
      ],
    }));
  it('unseen case 7', () => {
    const keys = Object.freeze([4, 2, 6, 1, 3, 5, 7]);
    const queries = Object.freeze([7, 0]);
    expect(solve(keys, queries)).toEqual({
      inorder: [1, 2, 3, 4, 5, 6, 7],
      height: 2,
      results: [
        { found: true, compares: 3 },
        { found: false, compares: 3 },
      ],
    });
    expect(keys).toEqual([4, 2, 6, 1, 3, 5, 7]);
    expect(queries).toEqual([7, 0]);
  });
  it('unseen case 8', () => {
    expect(() => solve([1, Number.NaN], [])).toThrow(TypeError);
    expect(() => solve([1], [Number.POSITIVE_INFINITY])).toThrow(TypeError);
    expect(() => solve([Number.NEGATIVE_INFINITY], [1])).toThrow(TypeError);
  });
}

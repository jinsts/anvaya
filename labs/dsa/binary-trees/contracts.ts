import { expect, it } from 'vitest';
// solve(list) reads a binary tree from a level-order list and returns its
// preorder, inorder, postorder and level-order values and its height. The
// list gives the root, then each node's left and right child in turn, level
// by level, with null for a missing child; a null has no children, and nulls
// at the end may be left out. Height counts edges on the longest path down
// from the root: 0 for one node, −1 for an empty tree. It does not mutate its
// input. An entry with no node left to be a child of is refused with a
// RangeError, and an entry that is neither null nor a finite number with a
// TypeError.
type Solve = (list: readonly (number | null)[]) => {
  preorder: number[];
  inorder: number[];
  postorder: number[];
  levelOrder: number[];
  height: number;
};
export function contracts(solve: Solve) {
  it('unseen case 1', () => {
    expect(solve([])).toEqual({
      preorder: [],
      inorder: [],
      postorder: [],
      levelOrder: [],
      height: -1,
    });
    expect(solve([4])).toEqual({
      preorder: [4],
      inorder: [4],
      postorder: [4],
      levelOrder: [4],
      height: 0,
    });
  });
  it('unseen case 2', () =>
    expect(solve([8, 3, 10])).toEqual({
      preorder: [8, 3, 10],
      inorder: [3, 8, 10],
      postorder: [3, 10, 8],
      levelOrder: [8, 3, 10],
      height: 1,
    }));
  it('unseen case 3', () =>
    expect(solve([5, null, 6, null, 7])).toEqual({
      preorder: [5, 6, 7],
      inorder: [5, 6, 7],
      postorder: [7, 6, 5],
      levelOrder: [5, 6, 7],
      height: 2,
    }));
  it('unseen case 4', () =>
    expect(solve([3, 2, null, 1])).toEqual({
      preorder: [3, 2, 1],
      inorder: [1, 2, 3],
      postorder: [1, 2, 3],
      levelOrder: [3, 2, 1],
      height: 2,
    }));
  it('unseen case 5', () =>
    expect(solve([10, 20, 30, null, 40, 50, null, null, null, 60])).toEqual({
      preorder: [10, 20, 40, 30, 50, 60],
      inorder: [20, 40, 10, 60, 50, 30],
      postorder: [40, 20, 60, 50, 30, 10],
      levelOrder: [10, 20, 30, 40, 50, 60],
      height: 3,
    }));
  it('unseen case 6', () =>
    expect(solve([0, -1, -1, null, null, 2, null, null])).toEqual({
      preorder: [0, -1, -1, 2],
      inorder: [-1, 0, 2, -1],
      postorder: [-1, 2, -1, 0],
      levelOrder: [0, -1, -1, 2],
      height: 2,
    }));
  it('unseen case 7', () => {
    const list = Object.freeze([1, 2, 3, 4, 5, 6, 7]);
    expect(solve(list)).toEqual({
      preorder: [1, 2, 4, 5, 3, 6, 7],
      inorder: [4, 2, 5, 1, 6, 3, 7],
      postorder: [4, 5, 2, 6, 7, 3, 1],
      levelOrder: [1, 2, 3, 4, 5, 6, 7],
      height: 2,
    });
    expect(list).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it('unseen case 8', () => {
    expect(() => solve([null, 1])).toThrow(RangeError);
    expect(() => solve([1, null, null, 2])).toThrow(RangeError);
    expect(() => solve([1, 2, null, null, null, 3])).toThrow(RangeError);
    expect(() => solve([Number.NaN])).toThrow(TypeError);
    expect(() => solve([1, Number.NEGATIVE_INFINITY])).toThrow(TypeError);
  });
}

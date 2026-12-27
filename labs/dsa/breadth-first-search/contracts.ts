import { expect, it } from 'vitest';
// solve(n, edges, source) runs breadth-first search on an undirected graph
// with vertices 0 … n − 1. Each edge [a, b] is appended to a's adjacency list
// and to b's (once, for a self-loop), in the order the edges are given, and
// the search scans each list in that order. A vertex is marked when it is
// enqueued, with its distance (edges from the source) and its parent (the
// vertex whose scan found it). It returns the visit order, and the distance
// and parent of every vertex, with null for the source's parent and for
// vertices that cannot be reached. It does not mutate its input. A vertex,
// source or n that is not an integer in range is refused with a RangeError.
type Edge = readonly [number, number];
type Solve = (
  n: number,
  edges: readonly Edge[],
  source: number,
) => {
  order: number[];
  distance: (number | null)[];
  parent: (number | null)[];
};
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve(1, [], 0)).toEqual({
      order: [0],
      distance: [0],
      parent: [null],
    }));
  it('unseen case 2', () =>
    expect(
      solve(
        4,
        [
          [0, 1],
          [1, 2],
          [2, 3],
        ],
        2,
      ),
    ).toEqual({
      order: [2, 1, 3, 0],
      distance: [2, 1, 0, 1],
      parent: [1, 2, null, 2],
    }));
  it('unseen case 3', () =>
    expect(
      solve(
        5,
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 0],
        ],
        0,
      ),
    ).toEqual({
      order: [0, 1, 4, 2, 3],
      distance: [0, 1, 2, 2, 1],
      parent: [null, 0, 1, 4, 0],
    }));
  it('unseen case 4', () =>
    expect(
      solve(
        5,
        [
          [0, 1],
          [2, 3],
        ],
        3,
      ),
    ).toEqual({
      order: [3, 2],
      distance: [null, null, 1, 0, null],
      parent: [null, null, 3, null, null],
    }));
  it('unseen case 5', () =>
    expect(
      solve(
        4,
        [
          [0, 3],
          [0, 1],
          [1, 2],
          [2, 3],
        ],
        0,
      ),
    ).toEqual({
      order: [0, 3, 1, 2],
      distance: [0, 1, 2, 1],
      parent: [null, 0, 3, 0],
    }));
  it('unseen case 6', () =>
    expect(
      solve(
        3,
        [
          [1, 1],
          [1, 2],
          [2, 1],
          [0, 2],
        ],
        1,
      ),
    ).toEqual({
      order: [1, 2, 0],
      distance: [2, 0, 1],
      parent: [2, null, 1],
    }));
  it('unseen case 7', () => {
    const edges = Object.freeze<Edge[]>([
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ]);
    expect(solve(5, edges, 4)).toEqual({
      order: [4, 0, 1, 2, 3],
      distance: [1, 2, 2, 2, 0],
      parent: [4, 0, 0, 0, null],
    });
    expect(edges).toEqual([
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ]);
  });
  it('unseen case 8', () => {
    expect(() => solve(3, [[0, 1]], 3)).toThrow(RangeError);
    expect(() => solve(3, [[0, 3]], 0)).toThrow(RangeError);
    expect(() => solve(3, [[0, 0.5]], 0)).toThrow(RangeError);
    expect(() => solve(0, [], 0)).toThrow(RangeError);
    expect(() => solve(-2, [], 0)).toThrow(RangeError);
  });
}

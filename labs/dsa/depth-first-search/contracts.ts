import { expect, it } from 'vitest';
// solve(n, edges) runs depth-first search over a directed graph with vertices
// 0 … n − 1. Each edge [a, b] goes from a to b and is appended to a's
// adjacency list in the order the edges are given; lists are scanned in that
// order, and the search starts from each vertex still white, in increasing
// order. A vertex turns grey when its visit starts and black when it
// finishes. If no edge ever reaches a grey vertex, it returns the finish
// order reversed as `order` and `cycle: null`. At the first edge from v to a
// grey vertex w, it stops and returns `order: null` and `cycle`: the path of
// open visits from w to v, starting with w. It does not mutate its input. A
// vertex or n that is not an integer in range is refused with a RangeError.
type Edge = readonly [number, number];
type Solve = (
  n: number,
  edges: readonly Edge[],
) => { order: number[] | null; cycle: number[] | null };
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve(1, [])).toEqual({ order: [0], cycle: null }));
  it('unseen case 2', () =>
    expect(
      solve(3, [
        [2, 1],
        [1, 0],
      ]),
    ).toEqual({ order: [2, 1, 0], cycle: null }));
  it('unseen case 3', () =>
    expect(
      solve(4, [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ]),
    ).toEqual({ order: [0, 2, 1, 3], cycle: null }));
  it('unseen case 4', () =>
    expect(
      solve(3, [
        [0, 1],
        [1, 2],
        [2, 0],
      ]),
    ).toEqual({ order: null, cycle: [0, 1, 2] }));
  it('unseen case 5', () =>
    expect(
      solve(3, [
        [0, 1],
        [2, 2],
      ]),
    ).toEqual({ order: null, cycle: [2] }));
  it('unseen case 6', () =>
    expect(solve(4, [])).toEqual({ order: [3, 2, 1, 0], cycle: null }));
  it('unseen case 7', () => {
    const edges = Object.freeze<Edge[]>([
      [0, 2],
      [0, 1],
      [1, 3],
      [3, 2],
    ]);
    expect(solve(4, edges)).toEqual({ order: [0, 1, 3, 2], cycle: null });
    expect(edges).toEqual([
      [0, 2],
      [0, 1],
      [1, 3],
      [3, 2],
    ]);
  });
  it('unseen case 8', () =>
    expect(
      solve(5, [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 1],
        [3, 4],
      ]),
    ).toEqual({ order: null, cycle: [1, 2, 3] }));
  it('unseen case 9', () => {
    expect(() => solve(3, [[0, 3]])).toThrow(RangeError);
    expect(() => solve(3, [[-1, 0]])).toThrow(RangeError);
    expect(() => solve(3, [[0, 0.5]])).toThrow(RangeError);
    expect(() => solve(-1, [])).toThrow(RangeError);
  });
}

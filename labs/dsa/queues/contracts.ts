import { expect, it } from 'vitest';
// solve(ops, capacity) applies ops, in order, to an empty queue kept in a ring
// buffer of `capacity` cells, with the front at index `head`, starting at 0. A
// number enqueues that value at cell (head + size) mod capacity. 'dequeue'
// removes the front value, appends it to `dequeued`, clears its cell and moves
// head forward one cell, wrapping from the last cell to 0. An enqueue onto a
// full ring first doubles the capacity, copying the values front first into
// cells 0, 1, … of the new buffer and setting head to 0; `copies` counts them.
// The ring never shrinks. It returns the dequeued values, the final buffer
// with null in empty cells, head and copies, and does not mutate its input. A
// dequeue from an empty queue, or a capacity that is not a positive integer,
// is refused with a RangeError.
export type QueueOp = number | 'dequeue';
type Solve = (
  ops: readonly QueueOp[],
  capacity: number,
) => {
  dequeued: number[];
  buffer: (number | null)[];
  head: number;
  copies: number;
};
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve([1, 2, 3], 4)).toEqual({
      dequeued: [],
      buffer: [1, 2, 3, null],
      head: 0,
      copies: 0,
    }));
  it('unseen case 2', () =>
    expect(solve([1, 2, 'dequeue', 3, 4, 5], 4)).toEqual({
      dequeued: [1],
      buffer: [5, 2, 3, 4],
      head: 1,
      copies: 0,
    }));
  it('unseen case 3', () =>
    expect(solve([1, 2, 3, 'dequeue', 'dequeue', 4, 5, 6], 3)).toEqual({
      dequeued: [1, 2],
      buffer: [3, 4, 5, 6, null, null],
      head: 0,
      copies: 3,
    }));
  it('unseen case 4', () =>
    expect(solve([7, 'dequeue', 8], 2)).toEqual({
      dequeued: [7],
      buffer: [null, 8],
      head: 1,
      copies: 0,
    }));
  it('unseen case 5', () => {
    expect(solve([], 1)).toEqual({
      dequeued: [],
      buffer: [null],
      head: 0,
      copies: 0,
    });
    expect(solve([1, 2, 3], 1)).toEqual({
      dequeued: [],
      buffer: [1, 2, 3, null],
      head: 0,
      copies: 3,
    });
  });
  it('unseen case 6', () =>
    expect(
      solve(
        [1, 2, 'dequeue', 3, 4, 5, 'dequeue', 'dequeue', 'dequeue', 'dequeue'],
        2,
      ),
    ).toEqual({
      dequeued: [1, 2, 3, 4, 5],
      buffer: [null, null, null, null],
      head: 0,
      copies: 2,
    }));
  it('unseen case 7', () => {
    const ops = Object.freeze<QueueOp[]>([5, 'dequeue', 6, 'dequeue', 7]);
    expect(solve(ops, 3)).toEqual({
      dequeued: [5, 6],
      buffer: [null, null, 7],
      head: 2,
      copies: 0,
    });
    expect(ops).toEqual([5, 'dequeue', 6, 'dequeue', 7]);
  });
  it('unseen case 8', () => {
    expect(() => solve(['dequeue'], 2)).toThrow(RangeError);
    expect(() => solve([1, 'dequeue', 'dequeue'], 2)).toThrow(RangeError);
    expect(() => solve([1], 0)).toThrow(RangeError);
    expect(() => solve([1], 1.5)).toThrow(RangeError);
    expect(() => solve([1], Number.NaN)).toThrow(RangeError);
  });
}

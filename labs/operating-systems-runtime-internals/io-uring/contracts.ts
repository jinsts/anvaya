import { expect, it } from 'vitest';
import type { Batch, RingResult } from './ring';
// solve(batches, entries) submits each batch of operations with one
// io_uring_enter call at its tick; each operation completes `takes` ticks
// later. Return the operation ids in completion order (ties in submission
// order), the number of io_uring_enter calls (batches with operations), the
// most operations in flight at once, and the tick the last completes (0 if
// none). Throw a RangeError for entries that are not a positive whole
// number, a batch larger than `entries`, a repeated id, a `takes` that is not
// a whole number from 1, or a batch at an earlier tick than the one before.
const op = (id: string, takes: number) => ({ id, takes });

export function contracts(
  solve: (batches: Batch[], entries: number) => RingResult,
) {
  it('unseen case 1: a short read finishes first', () =>
    expect(solve([{ at: 0, ops: [op('a', 5), op('b', 2)] }], 4)).toEqual({
      order: ['b', 'a'],
      syscalls: 1,
      peakInFlight: 2,
      finished: 5,
    }));
  it('unseen case 2: ties keep submission order', () =>
    expect(solve([{ at: 0, ops: [op('a', 2), op('b', 2)] }], 4).order).toEqual([
      'a',
      'b',
    ]));
  it('unseen case 3: a later batch overtakes', () =>
    expect(
      solve(
        [
          { at: 0, ops: [op('a', 4)] },
          { at: 1, ops: [op('b', 1)] },
        ],
        4,
      ),
    ).toEqual({
      order: ['b', 'a'],
      syscalls: 2,
      peakInFlight: 2,
      finished: 4,
    }));
  it('unseen case 4: batches that never overlap', () =>
    expect(
      solve(
        [
          { at: 0, ops: [op('a', 1)] },
          { at: 5, ops: [op('b', 1)] },
        ],
        2,
      ),
    ).toEqual({
      order: ['a', 'b'],
      syscalls: 2,
      peakInFlight: 1,
      finished: 6,
    }));
  it('unseen case 5: nothing submitted', () =>
    expect(solve([], 2)).toEqual({
      order: [],
      syscalls: 0,
      peakInFlight: 0,
      finished: 0,
    }));
  it('unseen case 6: a batch larger than the queue', () =>
    expect(() =>
      solve([{ at: 0, ops: [op('a', 1), op('b', 1), op('c', 1)] }], 2),
    ).toThrow(RangeError));
  it('unseen case 7: a repeated id', () =>
    expect(() =>
      solve(
        [
          { at: 0, ops: [op('a', 1)] },
          { at: 1, ops: [op('a', 1)] },
        ],
        2,
      ),
    ).toThrow(RangeError));
  it('unseen case 8: an operation that takes no time', () =>
    expect(() => solve([{ at: 0, ops: [op('a', 0)] }], 2)).toThrow(RangeError));
  it('unseen case 9: a batch at an earlier tick', () =>
    expect(() =>
      solve(
        [
          { at: 3, ops: [op('a', 1)] },
          { at: 1, ops: [op('b', 1)] },
        ],
        2,
      ),
    ).toThrow(RangeError));
}

import { expect, it } from 'vitest';
import type { Op, Result } from './fds';
// solve(ops, limit) runs open, dup, close, read, fork and exec operations on
// per-process descriptor tables, starting with process P1 whose descriptors
// 0–2 are taken, and returns each process's descriptors from 3 up (number,
// description number in creation order, path, offset, close-on-exec) and
// what each open and dup returned. open and dup take the lowest free
// descriptor below `limit`, or return 'EMFILE'; open creates a description at
// offset 0; dup shares the description and never sets close-on-exec; read
// advances the shared offset; fork copies the table, sharing descriptions;
// exec closes close-on-exec descriptors. Throw a RangeError for an unknown
// process or descriptor, a fork to an existing name, a negative or
// fractional read or a limit below 3, and a TypeError for an unknown op.
const open = (process: string, path: string, cloexec = false): Op => ({
  op: 'open',
  process,
  path,
  cloexec,
});
const slot = (
  fd: number,
  description: number,
  path: string,
  offset: number,
  cloexec = false,
) => ({ fd, description, path, offset, cloexec });

export function contracts(solve: (ops: Op[], limit: number) => Result) {
  it('unseen case 1: two opens of two files', () =>
    expect(solve([open('P1', 'a'), open('P1', 'b')], 64)).toEqual({
      tables: { P1: [slot(3, 1, 'a', 0), slot(4, 2, 'b', 0)] },
      returned: [3, 4],
    }));
  it('unseen case 2: a dup shares the offset', () =>
    expect(
      solve(
        [
          open('P1', 'log'),
          { op: 'dup', process: 'P1', fd: 3 },
          { op: 'read', process: 'P1', fd: 4, bytes: 7 },
        ],
        64,
      ).tables.P1,
    ).toEqual([slot(3, 1, 'log', 7), slot(4, 1, 'log', 7)]));
  it('unseen case 3: a closed descriptor is reused first', () =>
    expect(
      solve(
        [
          open('P1', 'a'),
          open('P1', 'b'),
          open('P1', 'c'),
          { op: 'close', process: 'P1', fd: 4 },
          open('P1', 'd'),
        ],
        64,
      ).returned,
    ).toEqual([3, 4, 5, 4]));
  it('unseen case 4: a child reads through a shared description', () =>
    expect(
      solve(
        [
          open('P1', 'x'),
          { op: 'fork', parent: 'P1', child: 'C' },
          { op: 'read', process: 'C', fd: 3, bytes: 2 },
          { op: 'close', process: 'C', fd: 3 },
        ],
        64,
      ).tables,
    ).toEqual({ P1: [slot(3, 1, 'x', 2)], C: [] }));
  it('unseen case 5: exec closes only close-on-exec descriptors', () =>
    expect(
      solve(
        [
          open('P1', 'keep'),
          open('P1', 'secret', true),
          { op: 'dup', process: 'P1', fd: 4 },
          { op: 'exec', process: 'P1' },
        ],
        64,
      ).tables.P1,
    ).toEqual([slot(3, 1, 'keep', 0), slot(5, 2, 'secret', 0)]));
  it('unseen case 6: the limit is reached', () =>
    expect(
      solve([open('P1', 'a'), open('P1', 'b'), open('P1', 'c')], 5).returned,
    ).toEqual([3, 4, 'EMFILE']));
  it('unseen case 7: a read through a closed descriptor', () =>
    expect(() =>
      solve(
        [
          open('P1', 'a'),
          { op: 'close', process: 'P1', fd: 3 },
          { op: 'read', process: 'P1', fd: 3, bytes: 1 },
        ],
        64,
      ),
    ).toThrow(RangeError));
  it('unseen case 8: a fork to an existing name', () =>
    expect(() =>
      solve([{ op: 'fork', parent: 'P1', child: 'P1' }], 64),
    ).toThrow(RangeError));
  it('unseen case 9: a limit below 3', () =>
    expect(() => solve([], 2)).toThrow(RangeError));
  it('unseen case 10: an unknown op', () =>
    expect(() =>
      solve([{ op: 'pipe', process: 'P1' } as unknown as Op], 64),
    ).toThrow(TypeError));
}

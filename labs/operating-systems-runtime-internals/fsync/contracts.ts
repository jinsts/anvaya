import { expect, it } from 'vitest';
import type { Op } from './durability';
// solve(files, ops, crashAfter) starts from a disk holding `files`, all
// durable, applies the first `crashAfter` operations, crashes, and returns
// the files the program can count on, by name in name order. Changes go to
// memory; fsync(name) makes that file's contents durable but not its
// directory entry; fsyncDir makes the directory's entries durable; rename
// moves a name atomically. A crash keeps only what was made durable, and a
// durably named file whose contents never were comes back empty. Throw a
// RangeError for a crash point outside 0..ops.length, an operation on a
// missing file, or a create of an existing name, and a TypeError for an
// unknown op.
type Files = Record<string, string>;

export function contracts(
  solve: (files: Files, ops: Op[], crashAfter: number) => Files,
) {
  const start = { 'a.txt': 'one', 'b.txt': 'two' };
  it('unseen case 1: a crash before anything happens', () =>
    expect(solve(start, [{ op: 'fsyncDir' }], 0)).toEqual(start));
  it('unseen case 2: a write that was never flushed', () =>
    expect(
      solve(start, [{ op: 'write', name: 'a.txt', data: 'uno' }], 1),
    ).toEqual(start));
  it('unseen case 3: a flushed write', () =>
    expect(
      solve(
        start,
        [
          { op: 'write', name: 'a.txt', data: 'uno' },
          { op: 'fsync', name: 'a.txt' },
        ],
        2,
      ),
    ).toEqual({ 'a.txt': 'uno', 'b.txt': 'two' }));
  it('unseen case 4: a new file flushed but its directory not', () =>
    expect(
      solve(
        {},
        [
          { op: 'create', name: 'n' },
          { op: 'write', name: 'n', data: 'x' },
          { op: 'fsync', name: 'n' },
        ],
        3,
      ),
    ).toEqual({}));
  it('unseen case 5: a durable name with no durable contents', () =>
    expect(
      solve(
        {},
        [
          { op: 'create', name: 'n' },
          { op: 'write', name: 'n', data: 'x' },
          { op: 'fsyncDir' },
        ],
        3,
      ),
    ).toEqual({ n: '' }));
  it('unseen case 6: a durable rename', () =>
    expect(
      solve(
        start,
        [{ op: 'rename', from: 'b.txt', to: 'c.txt' }, { op: 'fsyncDir' }],
        2,
      ),
    ).toEqual({ 'a.txt': 'one', 'c.txt': 'two' }));
  it('unseen case 7: a crash point past the end', () =>
    expect(() => solve(start, [], 1)).toThrow(RangeError));
  it('unseen case 8: a write to a missing file', () =>
    expect(() =>
      solve(start, [{ op: 'write', name: 'z', data: '' }], 1),
    ).toThrow(RangeError));
  it('unseen case 9: a create of an existing name', () =>
    expect(() => solve(start, [{ op: 'create', name: 'a.txt' }], 1)).toThrow(
      RangeError,
    ));
  it('unseen case 10: an unknown op', () =>
    expect(() =>
      solve(start, [{ op: 'truncate', name: 'a.txt' } as unknown as Op], 1),
    ).toThrow(TypeError));
}

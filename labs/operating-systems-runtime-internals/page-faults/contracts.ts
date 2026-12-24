import { expect, it } from 'vitest';
import type { Event, Outcome } from './faults';
// solve(events) runs page events for processes that start with P1, which
// begins with no page present, and returns each process's minor and major
// faults, in the order the processes were created, and how many anonymous
// frames (not the zero page) two or more running processes map at the end.
// A read of an absent page maps the zero page (minor). A write to an absent
// or read-only page is a minor fault: a new frame for an absent or zero page,
// a copy when another process maps the frame, otherwise the frame is reused.
// fork shares the parent's anonymous pages write-protected in both, but not
// file pages. A file page read is major if no process has read it before,
// minor if it is in the page cache. Fault-around: a file fault first maps
// every cached page of its window of 16 (pages 0-15, 16-31, ...) that the
// process does not map yet, so a later read of those pages costs nothing.
// Throw a RangeError for an event of a
// process that is not running, a fork to a name already used, or a page that
// is not a non-negative integer; throw a TypeError for an unknown op.
const r = (process: string, page: number): Event => ({
  op: 'read',
  process,
  page,
});
const w = (process: string, page: number): Event => ({
  op: 'write',
  process,
  page,
});
const fork = (parent: string, child: string): Event => ({
  op: 'fork',
  parent,
  child,
});
const none = { minor: 0, major: 0 };

export function contracts(solve: (events: Event[]) => Outcome) {
  it('unseen case 1: three new pages written', () =>
    expect(solve([w('P1', 4), w('P1', 5), w('P1', 6), w('P1', 4)])).toEqual({
      faults: { P1: { minor: 3, major: 0 } },
      shared: 0,
    }));
  it('unseen case 2: a read, a second read, then a write', () =>
    expect(solve([r('P1', 0), r('P1', 0), w('P1', 0)])).toEqual({
      faults: { P1: { minor: 2, major: 0 } },
      shared: 0,
    }));
  it('unseen case 3: a child writes one of two shared pages', () =>
    expect(
      solve([w('P1', 0), w('P1', 1), fork('P1', 'P2'), w('P2', 1)]),
    ).toEqual({
      faults: { P1: { minor: 2, major: 0 }, P2: { minor: 1, major: 0 } },
      shared: 1,
    }));
  it('unseen case 4: two children write, then the parent', () =>
    expect(
      solve([
        w('P1', 0),
        fork('P1', 'P2'),
        fork('P1', 'P3'),
        w('P2', 0),
        w('P3', 0),
        w('P1', 0),
      ]),
    ).toEqual({
      faults: {
        P1: { minor: 2, major: 0 },
        P2: { minor: 1, major: 0 },
        P3: { minor: 1, major: 0 },
      },
      shared: 0,
    }));
  it('unseen case 5: the child exits before the parent writes', () =>
    expect(
      solve([
        w('P1', 3),
        fork('P1', 'P2'),
        { op: 'exit', process: 'P2' },
        w('P1', 3),
      ]),
    ).toEqual({ faults: { P1: { minor: 2, major: 0 }, P2: none }, shared: 0 }));
  it('unseen case 6: a file page read by a parent and its child', () =>
    expect(
      solve([
        { op: 'read-file', process: 'P1', page: 9 },
        fork('P1', 'P2'),
        { op: 'read-file', process: 'P2', page: 9 },
        { op: 'read-file', process: 'P1', page: 9 },
      ]),
    ).toEqual({
      faults: { P1: { minor: 0, major: 1 }, P2: { minor: 1, major: 0 } },
      shared: 0,
    }));
  it('unseen case 7: a child of a zero page writes it', () =>
    expect(solve([r('P1', 2), fork('P1', 'P2'), w('P2', 2)])).toEqual({
      faults: { P1: { minor: 1, major: 0 }, P2: { minor: 1, major: 0 } },
      shared: 0,
    }));
  it('unseen case 12: a child reads four cached pages of one window', () =>
    expect(
      solve([
        { op: 'read-file', process: 'P1', page: 0 },
        { op: 'read-file', process: 'P1', page: 1 },
        { op: 'read-file', process: 'P1', page: 2 },
        { op: 'read-file', process: 'P1', page: 3 },
        fork('P1', 'P2'),
        { op: 'read-file', process: 'P2', page: 3 },
        { op: 'read-file', process: 'P2', page: 2 },
        { op: 'read-file', process: 'P2', page: 1 },
        { op: 'read-file', process: 'P2', page: 0 },
      ]),
    ).toEqual({
      faults: { P1: { minor: 0, major: 4 }, P2: { minor: 1, major: 0 } },
      shared: 0,
    }));
  it('unseen case 13: neighbouring pages in two windows', () =>
    expect(
      solve([
        { op: 'read-file', process: 'P1', page: 15 },
        { op: 'read-file', process: 'P1', page: 16 },
        fork('P1', 'P2'),
        { op: 'read-file', process: 'P2', page: 16 },
        { op: 'read-file', process: 'P2', page: 15 },
        { op: 'read-file', process: 'P2', page: 17 },
      ]),
    ).toEqual({
      faults: { P1: { minor: 0, major: 2 }, P2: { minor: 2, major: 1 } },
      shared: 0,
    }));
  it('unseen case 8: an event of a process that exited', () =>
    expect(() =>
      solve([fork('P1', 'P2'), { op: 'exit', process: 'P2' }, r('P2', 0)]),
    ).toThrow(RangeError));
  it('unseen case 9: a fork to a name already used', () =>
    expect(() => solve([fork('P1', 'P1')])).toThrow(RangeError));
  it('unseen case 10: a page number that is negative', () =>
    expect(() => solve([w('P1', -1)])).toThrow(RangeError));
  it('unseen case 11: an unknown op', () =>
    expect(() =>
      solve([{ op: 'map', process: 'P1', page: 0 } as unknown as Event]),
    ).toThrow(TypeError));
}

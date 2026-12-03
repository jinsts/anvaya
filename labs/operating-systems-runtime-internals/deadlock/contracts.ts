import { expect, it } from 'vitest';
import type { Snapshot } from './waitfor';
// solve(snapshot) builds the wait-for graph of a snapshot, in which each
// thread waits for at most one lock and a thread waiting for a held lock
// waits for its holder, and returns a deadlock cycle as the list of threads
// in it, starting from the alphabetically first and following the waits, or
// null if there is none. With several cycles, return the one whose threads,
// joined by commas in that order, sort first. Throw a RangeError for a lock
// held by two threads, a thread waiting for a lock it holds, or a wait for an
// empty lock name.
const s = (
  holds: Record<string, string[]>,
  waits: Record<string, string | null>,
): Snapshot => ({ holds, waits });

export function contracts(solve: (snapshot: Snapshot) => string[] | null) {
  it('unseen case 1: nobody waits', () =>
    expect(solve(s({ P: ['a'] }, { P: null }))).toBeNull());
  it('unseen case 2: a chain that ends', () =>
    expect(
      solve(s({ X: ['l1'], Y: ['l2'] }, { Y: 'l1', Z: 'l2', X: null })),
    ).toBeNull());
  it('unseen case 3: two threads wait for each other', () =>
    expect(solve(s({ Q: ['x'], P: ['y'] }, { Q: 'y', P: 'x' }))).toEqual([
      'P',
      'Q',
    ]));
  it('unseen case 4: three threads in a ring', () =>
    expect(
      solve(s({ R: ['c'], P: ['a'], Q: ['b'] }, { R: 'a', P: 'b', Q: 'c' })),
    ).toEqual(['P', 'Q', 'R']));
  it('unseen case 5: a wait for a free lock', () =>
    expect(solve(s({ P: ['a'] }, { P: 'b', Q: 'b' }))).toBeNull());
  it('unseen case 6: a thread waiting into a cycle is not in it', () =>
    expect(
      solve(s({ A: ['m'], B: ['n'], C: [] }, { A: 'n', B: 'm', C: 'm' })),
    ).toEqual(['A', 'B']));
  it('unseen case 7: two separate cycles', () =>
    expect(
      solve(
        s(
          { D: ['p'], E: ['q'], B: ['r'], C: ['t'] },
          { D: 'q', E: 'p', B: 't', C: 'r' },
        ),
      ),
    ).toEqual(['B', 'C']));
  it('unseen case 8: a lock held by two threads', () =>
    expect(() => solve(s({ P: ['a'], Q: ['a'] }, {}))).toThrow(RangeError));
  it('unseen case 9: a thread waits for its own lock', () =>
    expect(() => solve(s({ P: ['a'] }, { P: 'a' }))).toThrow(RangeError));
  it('unseen case 10: a wait for an unnamed lock', () =>
    expect(() => solve(s({}, { P: '' }))).toThrow(RangeError));
}

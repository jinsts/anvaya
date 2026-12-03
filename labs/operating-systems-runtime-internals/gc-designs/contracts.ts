import { expect, it } from 'vitest';
import type { Heap, Write } from './mark';
// solve(heap, roots, writes, barrier) marks the heap with three colours and
// returns the survivors (black at the end) and the lost objects (reachable
// from the roots at the end but still white), each sorted. Roots start grey
// on a first-in, first-out worklist; each step scans one grey object,
// shading its white children grey in slot order, and blackens it. A write
// with `after: n` happens once n objects have been scanned; with the barrier
// on, writing a pointer to a white object into a black one shades the white
// object grey. Writes planned after marking ends are applied before the
// sweep. Throw a RangeError for a pointer, root or write naming no object, a
// write to a slot the object lacks, or an `after` that is negative or not a
// whole number.
type Solve = (
  heap: Heap,
  roots: string[],
  writes: Write[],
  barrier: boolean,
) => { survivors: string[]; lost: string[] };
const w = (
  after: number,
  object: string,
  slot: number,
  value: string | null,
): Write => ({
  after,
  object,
  slot,
  value,
});
const pick = (o: { survivors: string[]; lost: string[] }) => ({
  survivors: o.survivors,
  lost: o.lost,
});

export function contracts(solve: Solve) {
  it('unseen case 1: with no writes, everything reachable survives', () =>
    expect(
      pick(solve({ R: ['X'], X: ['Y'], Y: [], Z: [] }, ['R'], [], false)),
    ).toEqual({ survivors: ['R', 'X', 'Y'], lost: [] }));
  it('unseen case 2: an unreachable cycle is reclaimed', () =>
    expect(
      pick(solve({ R: [], P: ['Q'], Q: ['P'] }, ['R'], [], false)),
    ).toEqual({ survivors: ['R'], lost: [] }));
  const hide = { R: ['M', null], M: ['N'], N: [] } as Heap;
  const move = [w(1, 'R', 1, 'N'), w(1, 'M', 0, null)];
  it('unseen case 3: moving a pointer into a black object hides a live object', () =>
    expect(pick(solve(hide, ['R'], move, false))).toEqual({
      survivors: ['M', 'R'],
      lost: ['N'],
    }));
  it('unseen case 4: the write barrier keeps it', () =>
    expect(pick(solve(hide, ['R'], move, true))).toEqual({
      survivors: ['M', 'N', 'R'],
      lost: [],
    }));
  it('unseen case 5: a pointer stored into a grey object is found when it is scanned', () =>
    expect(
      pick(
        solve(
          { R: ['S'], S: [null], T: [] },
          ['R'],
          [w(1, 'S', 0, 'T')],
          false,
        ),
      ),
    ).toEqual({ survivors: ['R', 'S', 'T'], lost: [] }));
  it('unseen case 6: a write before the first scan is seen by marking', () =>
    expect(
      pick(solve({ R: [null], U: [] }, ['R'], [w(0, 'R', 0, 'U')], false)),
    ).toEqual({ survivors: ['R', 'U'], lost: [] }));
  it('unseen case 7: an object unlinked during marking still survives this cycle', () =>
    expect(
      pick(solve({ R: ['W'], W: [] }, ['R'], [w(1, 'R', 0, null)], true)),
    ).toEqual({ survivors: ['R', 'W'], lost: [] }));
  it('unseen case 8: refuses pointers or roots that name no object', () => {
    expect(() => solve({ R: ['ghost'] }, ['R'], [], false)).toThrow(/ghost/);
    expect(() => solve({ R: [] }, ['S'], [], false)).toThrow(RangeError);
  });
  it('unseen case 9: refuses a write to a missing slot or at a negative step', () => {
    expect(() =>
      solve({ R: [null] }, ['R'], [w(0, 'R', 1, null)], false),
    ).toThrow(/slot/);
    expect(() =>
      solve({ R: [null] }, ['R'], [w(-1, 'R', 0, null)], false),
    ).toThrow(/after/);
  });
}

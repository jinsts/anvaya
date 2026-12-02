import { expect, it } from 'vitest';
import type { Folded, Rect } from './fold';
// solve(folded) merges stacks (frames root first, joined by ";") into a
// flame graph: one rectangle per distinct path of frames, with its depth
// (0 at the root), start and width in samples, and self (samples in which it
// was the leaf). Children sit above their parent from its start, siblings
// sorted alphabetically. Rectangles are ordered by depth, then start. Return
// the total sample count too. Throw a RangeError for a count that is not a
// positive whole number or a stack with an empty frame.
const f = (stack: string, count: number): Folded => ({ stack, count });
const rect = (
  name: string,
  depth: number,
  start: number,
  width: number,
  self: number,
): Rect => ({
  name,
  depth,
  start,
  width,
  self,
});
type Solve = (folded: Folded[]) => { total: number; rects: Rect[] };

export function contracts(solve: Solve) {
  it('unseen case 1: one stack is a tower of equal widths', () =>
    expect(solve([f('a;b', 3)])).toEqual({
      total: 3,
      rects: [rect('a', 0, 0, 3, 0), rect('b', 1, 0, 3, 3)],
    }));
  it('unseen case 2: identical stacks merge', () =>
    expect(solve([f('a;b', 1), f('a;b', 2)]).rects).toEqual([
      rect('a', 0, 0, 3, 0),
      rect('b', 1, 0, 3, 3),
    ]));
  it('unseen case 3: siblings are sorted alphabetically, not by size or order', () =>
    expect(solve([f('m;z', 1), f('m;a', 2)]).rects).toEqual([
      rect('m', 0, 0, 3, 0),
      rect('a', 1, 0, 2, 2),
      rect('z', 1, 2, 1, 1),
    ]));
  it('unseen case 4: a stack ending at a frame adds to its self time', () =>
    expect(solve([f('a', 2), f('a;b', 3)]).rects).toEqual([
      rect('a', 0, 0, 5, 2),
      rect('b', 1, 0, 3, 3),
    ]));
  it('unseen case 5: several roots share the x-axis', () =>
    expect(solve([f('b', 1), f('a;x', 2)])).toEqual({
      total: 3,
      rects: [
        rect('a', 0, 0, 2, 0),
        rect('b', 0, 2, 1, 1),
        rect('x', 1, 0, 2, 2),
      ],
    }));
  it('unseen case 6: the same name under different parents is a different rectangle', () =>
    expect(solve([f('a;b;a', 1), f('b', 1)]).rects).toEqual([
      rect('a', 0, 0, 1, 0),
      rect('b', 0, 1, 1, 1),
      rect('b', 1, 0, 1, 0),
      rect('a', 2, 0, 1, 1),
    ]));
  it('unseen case 7: no samples, no rectangles', () =>
    expect(solve([])).toEqual({ total: 0, rects: [] }));
  it('unseen case 8: refuses counts that are not positive whole numbers', () => {
    expect(() => solve([f('a', 0)])).toThrow(/count/);
    expect(() => solve([f('a', 1.5)])).toThrow(RangeError);
  });
  it('unseen case 9: refuses an empty frame', () => {
    expect(() => solve([f('a;;b', 1)])).toThrow(RangeError);
    expect(() => solve([f('', 1)])).toThrow(RangeError);
  });
}

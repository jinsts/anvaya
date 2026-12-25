import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { addPatterns, rippleAdd } from './example';
import { SUMS, scene } from './scene';

describe('column-by-column addition', () => {
  it('keeps the bits and the carry of addPatterns for every 4-bit pair', () => {
    for (let a = 0; a < 16; a++)
      for (let b = 0; b < 16; b++) {
        const columns = rippleAdd(a, b, 4);
        const { unsigned, carry, signedOverflow } = addPatterns(a, b, 4);
        const kept = columns.reduce((n, c) => n + c.sum * 2 ** c.position, 0);
        expect(kept).toBe(unsigned);
        const top = columns.at(-1)!;
        expect(top.carryOut === 1).toBe(carry);
        // Signed overflow is a carry into the top column that differs from
        // the carry out of it.
        expect(top.carryIn !== top.carryOut).toBe(signedOverflow);
      }
  });

  it('refuses patterns that do not fit', () => {
    expect(() => rippleAdd(16, 0, 4)).toThrow(RangeError);
  });

  it('gives a sound scene whose last frames show the model’s flags', () => {
    expect(sceneProblems(scene)).toEqual([]);
    SUMS.forEach(([a, b], i) => {
      const result = addPatterns(a, b, 4);
      expect(scene.frames.filter((f) => f.chapter === i).at(-1)!.stats).toEqual(
        {
          unsigned: result.unsigned,
          signed: String(result.signed).replace('-', '−'),
          carry: Number(result.carry),
          overflow: Number(result.signedOverflow),
        },
      );
    });
  });
});

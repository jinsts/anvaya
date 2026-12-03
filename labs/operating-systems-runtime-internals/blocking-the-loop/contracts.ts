import { expect, it } from 'vitest';
import type { Block, Delays } from './delay';
// solve(resolution, horizon, blocks) returns what an event-loop delay monitor
// records: a timer due `resolution` ms after the previous sample, fired when
// the loop is free (blocks are [at, at + ms), and back-to-back blocks hold it
// longer), set again from when it fired, until the next one would be due
// after `horizon`. Each sample is the time since the previous one. Return the
// samples and the nearest-rank p50 and p99 and the maximum. Throw a
// RangeError for a resolution that is not positive, a negative horizon, or a
// block with a negative start or length.
type Solve = (resolution: number, horizon: number, blocks: Block[]) => Delays;
const b = (at: number, ms: number): Block => ({ at, ms });

export function contracts(solve: Solve) {
  it('unseen case 1: an idle loop samples exactly the resolution', () =>
    expect(solve(10, 50, [])).toEqual({
      samples: [10, 10, 10, 10, 10],
      p50: 10,
      p99: 10,
      max: 10,
    }));
  it('unseen case 2: a block over a due time delays that one sample', () =>
    expect(solve(10, 40, [b(15, 10)]).samples).toEqual([10, 15, 10]));
  it('unseen case 3: a block starting exactly when the timer is due holds it', () =>
    expect(solve(10, 30, [b(20, 5)]).samples).toEqual([10, 15]));
  it('unseen case 4: a block ending exactly when the timer is due does not', () =>
    expect(solve(10, 30, [b(15, 5)]).samples).toEqual([10, 10, 10]));
  it('unseen case 5: a long block is one long sample, not several', () =>
    expect(solve(10, 60, [b(5, 40)]).samples).toEqual([45, 10]));
  it('unseen case 6: one slow sample in ten sets the p99 and the maximum', () =>
    expect(solve(10, 100, [b(95, 30)])).toEqual({
      samples: [10, 10, 10, 10, 10, 10, 10, 10, 10, 35],
      p50: 10,
      p99: 35,
      max: 35,
    }));
  it('unseen case 7: back-to-back blocks hold the timer through both', () =>
    expect(solve(10, 40, [b(12, 8), b(20, 10)]).samples).toEqual([10, 20, 10]));
  it('unseen case 8: no samples when the horizon is shorter than the resolution', () =>
    expect(solve(10, 5, [])).toEqual({ samples: [], p50: 0, p99: 0, max: 0 }));
  it('unseen case 9: refuses a resolution that is not positive and negative times', () => {
    expect(() => solve(0, 10, [])).toThrow(/resolution/);
    expect(() => solve(10, -1, [])).toThrow(/horizon/);
    expect(() => solve(10, 10, [b(-1, 5)])).toThrow(RangeError);
  });
}

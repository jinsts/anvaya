import { expect, it } from 'vitest';
import type { Event, SemState } from './semaphore';
// solve(events, permits) runs wait and post events against a counting
// semaphore that starts with `permits` and returns the threads that got a
// permit, in order, the threads still blocked, longest first, and the value
// left. wait takes a permit if the value is above 0 and otherwise blocks;
// post hands its permit to the longest-blocked thread or, if none is
// blocked, adds 1 to the value. Any thread may post. Throw a RangeError for
// permits that are not a whole number from 0, an event by a blocked thread or
// an empty thread name, and a TypeError for an unknown op.
const wait = (thread: string): Event => ({ thread, op: 'wait' });
const post = (thread: string): Event => ({ thread, op: 'post' });

export function contracts(
  solve: (events: Event[], permits: number) => SemState,
) {
  it('unseen case 1: more waiters than permits', () =>
    expect(solve([wait('A'), wait('B'), wait('C')], 2)).toEqual({
      proceeded: ['A', 'B'],
      waiting: ['C'],
      value: 0,
    }));
  it('unseen case 2: a post hands the permit on', () =>
    expect(solve([wait('A'), wait('B'), post('A')], 1)).toEqual({
      proceeded: ['A', 'B'],
      waiting: [],
      value: 0,
    }));
  it('unseen case 3: a post with nobody waiting raises the value', () =>
    expect(solve([post('X'), post('X'), wait('A')], 0)).toEqual({
      proceeded: ['A'],
      waiting: [],
      value: 1,
    }));
  it('unseen case 4: blocked threads proceed in order', () =>
    expect(
      solve([wait('A'), wait('B'), wait('C'), post('X'), post('X')], 0),
    ).toEqual({ proceeded: ['A', 'B'], waiting: ['C'], value: 0 }));
  it('unseen case 5: no events', () =>
    expect(solve([], 3)).toEqual({ proceeded: [], waiting: [], value: 3 }));
  it('unseen case 6: negative permits', () =>
    expect(() => solve([], -1)).toThrow(RangeError));
  it('unseen case 7: permits that are not whole', () =>
    expect(() => solve([], 1.5)).toThrow(RangeError));
  it('unseen case 8: a blocked thread posts', () =>
    expect(() => solve([wait('A'), post('A')], 0)).toThrow(RangeError));
  it('unseen case 9: an unknown op', () =>
    expect(() =>
      solve([{ thread: 'A', op: 'signal' } as unknown as Event], 1),
    ).toThrow(TypeError));
}

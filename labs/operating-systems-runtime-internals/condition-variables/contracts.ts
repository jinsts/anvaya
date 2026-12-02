import { expect, it } from 'vitest';
import type { Event, Outcome } from './queue';
// solve(events, capacity) runs put and take events against a bounded
// blocking queue and returns what completed, in order ("P put a", "C took a"),
// the items left (oldest first) and the threads still blocked (in the order
// they blocked). A put on a full queue blocks its producer with the item; a
// take on an empty queue blocks its consumer. A put that finds a consumer
// waiting hands the item to the longest-waiting consumer; a take that frees
// a slot lets the longest-waiting producer's item in at once. Throw a
// RangeError for a capacity that is not a positive whole number, an event by
// a blocked thread or an empty thread name, and a TypeError for an unknown op.
const put = (thread: string, item: string): Event => ({
  thread,
  op: 'put',
  item,
});
const take = (thread: string): Event => ({ thread, op: 'take' });

export function contracts(
  solve: (events: Event[], capacity: number) => Outcome,
) {
  it('unseen case 1: room for everything', () =>
    expect(
      solve([put('P', 'a'), put('P', 'b'), take('C'), take('C')], 2),
    ).toEqual({
      completions: ['P put a', 'P put b', 'C took a', 'C took b'],
      queue: [],
      blocked: [],
    }));
  it('unseen case 2: a producer blocks on a full queue', () =>
    expect(solve([put('P', 'a'), put('Q', 'b')], 1)).toEqual({
      completions: ['P put a'],
      queue: ['a'],
      blocked: ['Q'],
    }));
  it('unseen case 3: a waiting consumer gets the next item', () =>
    expect(solve([take('C'), put('P', 'x')], 3)).toEqual({
      completions: ['P put x', 'C took x'],
      queue: [],
      blocked: [],
    }));
  it('unseen case 4: waiting consumers are served in order', () =>
    expect(
      solve([take('C1'), take('C2'), put('P', 'a'), put('P', 'b')], 2),
    ).toEqual({
      completions: ['P put a', 'C1 took a', 'P put b', 'C2 took b'],
      queue: [],
      blocked: [],
    }));
  it('unseen case 5: a take lets a blocked producer in', () =>
    expect(
      solve([put('P', 'a'), put('P', 'b'), put('Q', 'c'), take('C')], 2),
    ).toEqual({
      completions: ['P put a', 'P put b', 'C took a', 'Q put c'],
      queue: ['b', 'c'],
      blocked: [],
    }));
  it('unseen case 6: a capacity of zero', () =>
    expect(() => solve([], 0)).toThrow(RangeError));
  it('unseen case 7: a blocked consumer acts again', () =>
    expect(() => solve([take('C'), take('C')], 1)).toThrow(RangeError));
  it('unseen case 8: an unknown op', () =>
    expect(() =>
      solve([{ thread: 'P', op: 'peek' } as unknown as Event], 1),
    ).toThrow(TypeError));
  it('unseen case 9: an empty thread name', () =>
    expect(() => solve([take('')], 1)).toThrow(RangeError));
}

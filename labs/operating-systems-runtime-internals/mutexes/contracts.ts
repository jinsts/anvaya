import { expect, it } from 'vitest';
import type { Event, MutexState } from './mutex';
// solve(events) runs lock and unlock events through a three-state futex
// mutex (word 0 unlocked, 1 locked, 2 locked with possible waiters) and
// returns the final state: the word, the holder, the threads asleep (longest
// first), the futex waits and wakes, and the fast paths (lock or unlock with
// no system call). lock: 0 → 1 fast; otherwise set 2 and futex wait. unlock:
// 1 → 0 fast; 2 → futex wake, and the longest waiter, if any, takes the lock
// with the word left at 2, else the word becomes 0. Throw a RangeError for an
// event by a sleeping thread, a lock by the holder, an unlock by a thread
// that does not hold the mutex or an empty thread name, and a TypeError for
// an unknown op.
const lock = (thread: string): Event => ({ thread, op: 'lock' });
const unlock = (thread: string): Event => ({ thread, op: 'unlock' });
const state = (s: Partial<MutexState>): MutexState => ({
  word: 0,
  holder: null,
  waiting: [],
  futexWaits: 0,
  futexWakes: 0,
  fastPaths: 0,
  ...s,
});

export function contracts(solve: (events: Event[]) => MutexState) {
  it('unseen case 1: no events', () => expect(solve([])).toEqual(state({})));
  it('unseen case 2: two threads take turns without overlapping', () =>
    expect(solve([lock('P'), unlock('P'), lock('Q'), unlock('Q')])).toEqual(
      state({ fastPaths: 4 }),
    ));
  it('unseen case 3: one waiter, handed the lock', () =>
    expect(solve([lock('P'), lock('Q'), unlock('P')])).toEqual(
      state({
        word: 2,
        holder: 'Q',
        futexWaits: 1,
        futexWakes: 1,
        fastPaths: 1,
      }),
    ));
  it('unseen case 4: the last unlock wakes nobody but still calls wake', () =>
    expect(solve([lock('P'), lock('Q'), unlock('P'), unlock('Q')])).toEqual(
      state({ futexWaits: 1, futexWakes: 2, fastPaths: 1 }),
    ));
  it('unseen case 5: three waiters queue in order', () =>
    expect(
      solve([lock('P'), lock('Q'), lock('R'), lock('S'), unlock('P')]),
    ).toEqual(
      state({
        word: 2,
        holder: 'Q',
        waiting: ['R', 'S'],
        futexWaits: 3,
        futexWakes: 1,
        fastPaths: 1,
      }),
    ));
  it('unseen case 6: a sleeping thread cannot act', () =>
    expect(() => solve([lock('P'), lock('Q'), unlock('Q')])).toThrow(
      RangeError,
    ));
  it('unseen case 7: the holder locks again', () =>
    expect(() => solve([lock('P'), lock('P')])).toThrow(RangeError));
  it('unseen case 8: an unlock by a thread that does not hold it', () =>
    expect(() => solve([lock('P'), unlock('Q')])).toThrow(RangeError));
  it('unseen case 9: an unknown op', () =>
    expect(() =>
      solve([{ thread: 'P', op: 'trylock' } as unknown as Event]),
    ).toThrow(TypeError));
}

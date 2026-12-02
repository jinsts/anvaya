import { expect, it } from 'vitest';
import type { Callback, Ran } from './phases';
// solve(program, startup) runs callbacks the way Node's event loop does and
// returns each with its phase and the time it ran. The program schedules its
// callbacks at time 0; the loop starts at `startup`. Each iteration: timers
// due by the time the phase starts (in due order, then scheduling order; a
// delay under 1 ms counts as 1); poll, running I/O callbacks whose results
// are ready, and first blocking until the next I/O result or timer if no
// immediate or close callback is waiting; check, running the immediates
// queued before it; close. A callback's cost advances the clock; the
// callbacks it schedules are scheduled at the time it runs. Throw a
// RangeError for an unknown kind or a negative startup, delay or cost.
type Solve = (program: Callback[], startup?: number) => Ran[];
const names = (ran: Ran[]) => ran.map((r) => r.name);

export function contracts(solve: Solve) {
  const race: Callback[] = [
    { name: 't', kind: 'timeout', after: 0 },
    { name: 'i', kind: 'immediate' },
  ];
  it('unseen case 1: from the main module, an immediate wins when the loop starts within 1 ms', () =>
    expect(names(solve(race, 0))).toEqual(['i', 't']));
  it('unseen case 2: and the timeout wins when the loop starts later', () =>
    expect(names(solve(race, 1.5))).toEqual(['t', 'i']));
  it('unseen case 3: inside an I/O callback, the immediate always comes first', () =>
    expect(
      solve([
        {
          name: 'io',
          kind: 'io',
          after: 4,
          then: [
            { name: 't', kind: 'timeout', after: 0 },
            { name: 'i', kind: 'immediate' },
          ],
        },
      ]),
    ).toEqual([
      { name: 'io', phase: 'poll', at: 4 },
      { name: 'i', phase: 'check', at: 4 },
      { name: 't', phase: 'timers', at: 5 },
    ]));
  it('unseen case 4: an immediate scheduled during check waits for the next iteration', () =>
    expect(
      names(
        solve([
          {
            name: 'A',
            kind: 'immediate',
            then: [{ name: 'B', kind: 'immediate' }],
          },
          { name: 'C', kind: 'immediate' },
        ]),
      ),
    ).toEqual(['A', 'C', 'B']));
  it('unseen case 5: close callbacks come after check in the same iteration', () =>
    expect(
      solve([
        { name: 'c', kind: 'close' },
        { name: 'i', kind: 'immediate' },
      ]).map((r) => r.phase),
    ).toEqual(['check', 'close']));
  it('unseen case 6: timers run in due order, then in the order they were set', () =>
    expect(
      names(
        solve([
          { name: 'x', kind: 'timeout', after: 3 },
          { name: 'y', kind: 'timeout', after: 3 },
          { name: 'z', kind: 'timeout', after: 2 },
        ]),
      ),
    ).toEqual(['z', 'x', 'y']));
  it('unseen case 7: a timeout set inside a timer runs in a later iteration', () =>
    expect(
      names(
        solve(
          [
            {
              name: 't1',
              kind: 'timeout',
              after: 0,
              then: [{ name: 't2', kind: 'timeout', after: 0 }],
            },
            { name: 'i', kind: 'immediate' },
          ],
          1,
        ),
      ),
    ).toEqual(['t1', 'i', 't2']));
  it('unseen case 8: a slow callback delays a due timer', () =>
    expect(
      solve([
        { name: 'io', kind: 'io', after: 1, cost: 10 },
        { name: 't', kind: 'timeout', after: 2 },
      ]),
    ).toEqual([
      { name: 'io', phase: 'poll', at: 1 },
      { name: 't', phase: 'timers', at: 11 },
    ]));
  it('unseen case 9: refuses unknown kinds and negative times', () => {
    expect(() => solve([{ name: 'x', kind: 'interval' as 'timeout' }])).toThrow(
      /kind/,
    );
    expect(() => solve([{ name: 'x', kind: 'timeout', after: -1 }])).toThrow(
      RangeError,
    );
    expect(() => solve([], -1)).toThrow(/startup/);
  });
}

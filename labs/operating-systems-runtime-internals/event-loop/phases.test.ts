import { expect, it } from 'vitest';
import { runLoop, phasesExample } from './phases';
import recording from './loop.json';

it('prints the lesson’s expected output', () =>
  expect(phasesExample()).toBe(
    'inside I/O: read done (poll, 2 ms), immediate (check, 2 ms), timeout (timers, 3 ms)\nmain, loop starts at 0 ms: immediate (check, 0 ms), timeout (timers, 1 ms)\nmain, loop starts at 1 ms: timeout (timers, 1 ms), immediate (check, 1 ms)',
  ));

it('card 01: a close, a read that schedules an immediate and a timeout, and a 5 ms timer', () =>
  expect(
    runLoop([
      { name: 't', kind: 'timeout', after: 5 },
      {
        name: 'read',
        kind: 'io',
        after: 2,
        then: [
          { name: 'i', kind: 'immediate' },
          { name: 'u', kind: 'timeout', after: 0 },
        ],
      },
      { name: 'c', kind: 'close' },
    ]).map((r) => `${r.name}@${r.at}`),
  ).toEqual(['c@0', 'read@2', 'i@2', 'u@3', 't@5']));

it('the recording: Node ran the fixed orders as the model does, and the main-module race went both ways', () => {
  const names = (ran: ReturnType<typeof runLoop>) =>
    ran.map((r) => r.name).join(' ');
  expect(recording.orders['in-io']).toBe(
    names(
      runLoop([
        {
          name: 'io',
          kind: 'io',
          after: 1,
          then: [
            { name: 'timeout', kind: 'timeout', after: 0 },
            { name: 'immediate', kind: 'immediate' },
          ],
        },
      ]).slice(1),
    ),
  );
  expect(recording.orders.nested).toBe(
    names(
      runLoop([
        {
          name: 'A',
          kind: 'immediate',
          then: [{ name: 'B', kind: 'immediate' }],
        },
        { name: 'C', kind: 'immediate' },
      ]),
    ),
  );
  expect(recording.mainRace.timeoutFirst).toBeGreaterThan(0);
  expect(recording.mainRace.immediateFirst).toBeGreaterThan(0);
  expect(
    recording.mainRace.timeoutFirst + recording.mainRace.immediateFirst,
  ).toBe(50);
  expect(recording.environment).toContain('not the owner');
});

it('the recording: a pool of 4 on 4 cores finished in two waves; a pool of 8 finished nothing sooner overall', () => {
  const [four, eight] = recording.pool.map((p) =>
    [...p.finishes].sort((a, b) => a - b),
  );
  expect(four!.length).toBe(8);
  expect(four![3]!).toBeLessThan(0.75 * four![4]!);
  expect(eight![0]!).toBeGreaterThan(four![0]!);
  expect(eight![7]!).toBeGreaterThanOrEqual(0.8 * four![7]!);
});

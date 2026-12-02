import { describe as group, expect, it } from 'vitest';
import {
  BOOKING,
  LOCKED_BOOKING,
  canRun,
  explore,
  initial,
  outcomes,
  raceExample,
  run,
  type Program,
} from './race';
import recording from './booking.json';

it('prints the lesson example', () => {
  expect(raceExample()).toBe(
    'unlocked: bookedA=0 bookedB=1 seats=0 (3 schedules, e.g. BBBBAAB); bookedA=1 bookedB=0 seats=0 (3 schedules, e.g. AAAAABB); bookedA=1 bookedB=1 seats=0 (240 schedules, e.g. AAABAABBBB)\nlocked: bookedA=0 bookedB=1 seats=0 (1 schedule, e.g. BBBBBBBAAAA); bookedA=1 bookedB=0 seats=0 (1 schedule, e.g. AAAAAAABBBB)',
  );
});

group('the model', () => {
  it('oversells only when both checks come before either store', () => {
    // A's load, then B's load, then both act: the example schedule.
    const oversold = explore(BOOKING).find((o) =>
      o.outcome.startsWith('bookedA=1 bookedB=1'),
    )!;
    let state = initial(BOOKING);
    for (const t of oversold.example) state = run(BOOKING, state, t);
    expect(state.shared).toEqual({ seats: 0, bookedA: 1, bookedB: 1 });
  });
  it('blocks a thread at a lock another thread holds', () => {
    let state = initial(LOCKED_BOOKING);
    state = run(LOCKED_BOOKING, state, 0);
    expect(canRun(LOCKED_BOOKING, state, 1)).toBe(false);
    expect(() => run(LOCKED_BOOKING, state, 1)).toThrow(/cannot take m/);
  });
  it('counts every schedule exactly once', () => {
    // Two threads of one write each: AB and BA.
    const p: Program = {
      shared: { x: 0 },
      threads: [
        [{ op: 'write', var: 'x', value: 1 }],
        [{ op: 'write', var: 'x', value: 2 }],
      ],
    };
    expect(explore(p).map((o) => o.schedules)).toEqual([1, 1]);
  });
  it('refuses a lock the thread already holds', () => {
    const p: Program = {
      shared: {},
      threads: [
        [
          { op: 'lock', lock: 'm' },
          { op: 'lock', lock: 'm' },
        ],
      ],
    };
    expect(() => outcomes(p)).toThrow(/already holds m/);
  });
  it('answers card 01’s prediction', () => {
    expect(
      outcomes({
        shared: { x: 0 },
        threads: [
          [
            { op: 'load', reg: 'r', var: 'x' },
            { op: 'add', reg: 'r', value: 1 },
            { op: 'store', var: 'x', reg: 'r' },
          ],
          [{ op: 'write', var: 'x', value: 10 }],
        ],
      }),
    ).toEqual(['x=1', 'x=10', 'x=11']);
  });
  it('refuses an empty program', () => {
    expect(() => outcomes({ shared: {}, threads: [] })).toThrow(RangeError);
  });
});

group('the booking.c recording', () => {
  // The lesson says: the locked version never oversold; the unlocked one
  // oversold in some rounds even with the act right after the check, and
  // more often in every round when work sat between them.
  const by = (variant: string) =>
    recording.records.filter((r) => r.variant === variant);
  it('never oversold under the lock', () => {
    expect(by('locked').length).toBe(5);
    for (const r of by('locked')) expect(r.oversold).toBe(0);
  });
  it('oversold more often with work between check and act', () => {
    const total = (v: string) => by(v).reduce((n, r) => n + r.oversold, 0);
    expect(total('adjacent')).toBeGreaterThan(0);
    const adjacent = by('adjacent');
    const work = by('work');
    adjacent.forEach((a, i) =>
      expect(work[i]!.oversold).toBeGreaterThan(a.oversold),
    );
    // Rare either way: under 1% of trials.
    for (const r of [...by('adjacent'), ...by('work')])
      expect(r.oversold / r.trials).toBeLessThan(0.01);
  });
  it('oversold about 1 in 8,000 trials when acting at once', () => {
    const a = by('adjacent');
    const rate =
      a.reduce((n, r) => n + r.oversold, 0) /
      a.reduce((n, r) => n + r.trials, 0);
    expect(rate).toBeGreaterThan(1 / 10000);
    expect(rate).toBeLessThan(1 / 6500);
  });
  it('recorded where it ran', () => {
    expect(recording.environment).toContain('not the owner');
  });
});

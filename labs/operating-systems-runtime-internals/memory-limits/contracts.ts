import { expect, it } from 'vitest';
import type { Limits, Result, Step } from './charge';
// solve(limits, steps) charges each step's MiB of anonymous memory or page
// cache to a cgroup and returns, per step, what happened (ok, reclaimed,
// throttled or killed) with the anonymous and cache MiB after it, the
// memory.events counts (high, max, oomKill) and the shell status (0, or 137
// after a kill). Over max: reclaim cache down to max, else kill and stop.
// Then over high: reclaim cache down to high, else throttle. Usage equal to
// a limit is not over it. Throw a RangeError for a max that is not positive,
// a high that is not positive or above max, a step that is not positive, or
// an unknown kind.
const a = (mib: number): Step => ({ kind: 'anon', mib });
const f = (mib: number): Step => ({ kind: 'file', mib });
const lim = (max: number, high: number | null = null): Limits => ({
  max,
  high,
});

export function contracts(solve: (limits: Limits, steps: Step[]) => Result) {
  it('unseen case 1: under the limit nothing happens', () =>
    expect(solve(lim(100), [a(30), f(30)])).toEqual({
      steps: [
        { event: 'ok', anon: 30, file: 0 },
        { event: 'ok', anon: 30, file: 30 },
      ],
      events: { high: 0, max: 0, oomKill: 0 },
      status: 0,
    }));
  it('unseen case 2: page cache over max is reclaimed, not killed', () =>
    expect(solve(lim(64), [f(192)])).toEqual({
      steps: [{ event: 'reclaimed', anon: 0, file: 64 }],
      events: { high: 0, max: 1, oomKill: 0 },
      status: 0,
    }));
  it('unseen case 3: anonymous memory over max is killed, and nothing runs after', () =>
    expect(solve(lim(64), [a(40), a(40), a(8)])).toEqual({
      steps: [
        { event: 'ok', anon: 40, file: 0 },
        { event: 'killed', anon: 80, file: 0 },
      ],
      events: { high: 0, max: 1, oomKill: 1 },
      status: 137,
    }));
  it('unseen case 4: usage equal to max is allowed', () =>
    expect(solve(lim(64), [a(64)]).steps).toEqual([
      { event: 'ok', anon: 64, file: 0 },
    ]));
  it('unseen case 5: cache is reclaimed to make room for anonymous memory', () =>
    expect(solve(lim(100), [f(80), a(40)])).toEqual({
      steps: [
        { event: 'ok', anon: 0, file: 80 },
        { event: 'reclaimed', anon: 40, file: 60 },
      ],
      events: { high: 0, max: 1, oomKill: 0 },
      status: 0,
    }));
  it('unseen case 6: over high with nothing to reclaim is throttled, never killed', () =>
    expect(solve(lim(200, 100), [a(150)])).toEqual({
      steps: [{ event: 'throttled', anon: 150, file: 0 }],
      events: { high: 1, max: 0, oomKill: 0 },
      status: 0,
    }));
  it('unseen case 7: over high, cache is reclaimed down to high', () =>
    expect(solve(lim(200, 100), [f(90), a(30)])).toEqual({
      steps: [
        { event: 'ok', anon: 0, file: 90 },
        { event: 'reclaimed', anon: 30, file: 70 },
      ],
      events: { high: 1, max: 0, oomKill: 0 },
      status: 0,
    }));
  it('unseen case 8: refuses limits that are not positive or a high above max', () => {
    expect(() => solve(lim(0), [])).toThrow(RangeError);
    expect(() => solve(lim(64, 65), [])).toThrow(/high/);
    expect(() => solve(lim(64, 0), [])).toThrow(/high/);
  });
  it('unseen case 9: refuses a step that is not positive or of an unknown kind', () => {
    expect(() => solve(lim(64), [a(0)])).toThrow(/mib/);
    expect(() =>
      solve(lim(64), [{ kind: 'swap', mib: 1 } as unknown as Step]),
    ).toThrow(/kind/);
  });
}

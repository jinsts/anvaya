import { expect, it } from 'vitest';
import type { Request, Runtime } from './serve';
// solve(runtime, requests) returns each request's finish time. A request
// arrives, takes a slot (at most `slots` in progress; null for no limit),
// then a core for `cpu` ms, then waits `wait` ms, keeping its core during the
// wait only if `waitHoldsCore`, and finishes, freeing its slot. Slots and
// cores go first come, first served (by arrival, then list order), and a CPU
// phase runs to the end. Throw a RangeError for cores that are not a whole
// number of at least 1, slots that are not null or such a number, or an
// arrival, cpu or wait that is negative or not finite.
const req = (arrival: number, cpu: number, wait: number): Request => ({
  arrival,
  cpu,
  wait,
});
const rt = (
  cores: number,
  slots: number | null,
  waitHoldsCore = false,
): Runtime => ({
  cores,
  slots,
  waitHoldsCore,
});

export function contracts(
  solve: (runtime: Runtime, requests: Request[]) => number[],
) {
  it('unseen case 1: one request takes its CPU time plus its wait', () =>
    expect(solve(rt(1, null), [req(0, 3, 4)])).toEqual([7]));
  it('unseen case 2: on one core, CPU work queues', () =>
    expect(solve(rt(1, null), [req(0, 10, 0), req(0, 10, 0)])).toEqual([
      10, 20,
    ]));
  it('unseen case 3: a wait that holds the only core delays everyone', () =>
    expect(solve(rt(1, null, true), [req(0, 1, 5), req(2, 1, 5)])).toEqual([
      6, 12,
    ]));
  it('unseen case 4: a pool of two threads makes the third request wait for a slot', () =>
    expect(
      solve(rt(1, 2), [req(0, 2, 10), req(0, 2, 10), req(0, 2, 10)]),
    ).toEqual([12, 14, 24]));
  it('unseen case 5: without a slot limit, only cores limit', () =>
    expect(
      solve(rt(2, null), [req(0, 4, 1), req(0, 4, 1), req(0, 4, 1)]),
    ).toEqual([5, 5, 9]));
  it('unseen case 6: a request arriving to an idle runtime starts at once', () =>
    expect(solve(rt(1, null), [req(0, 1, 1), req(10, 1, 0)])).toEqual([2, 11]));
  it('unseen case 7: no CPU and no wait finishes on arrival', () =>
    expect(solve(rt(1, 1), [req(3, 0, 0)])).toEqual([3]));
  it('unseen case 8: refuses cores or slots that are not whole numbers of at least 1', () => {
    expect(() => solve(rt(0, null), [])).toThrow(/cores/);
    expect(() => solve(rt(1, 0), [])).toThrow(/slots/);
    expect(() => solve(rt(1, 1.5), [])).toThrow(RangeError);
  });
  it('unseen case 9: refuses negative or non-finite times', () => {
    expect(() => solve(rt(1, null), [req(0, 1, -1)])).toThrow(/wait/);
    expect(() => solve(rt(1, null), [req(0, Number.NaN, 1)])).toThrow(/cpu/);
  });
}

import { expect, it } from 'vitest';
import type { Program, Step } from './race';
// solve(program) runs every interleaving of the program's threads, each step
// indivisible, registers private and starting at 0, and returns the distinct
// outcomes sorted: each is "name=value" for every shared variable in name
// order, joined by spaces, or "stuck" when no thread can move before all have
// finished. A thread reaching `lock` waits while another thread holds it.
// `skipIfLess` skips the next `count` steps when the register is below
// `value`. Throw a RangeError for a program with no threads or more than 24
// steps, a shared variable that does not exist, an unlock of a lock the
// thread does not hold, a lock the thread already holds, or a skip past the
// end of a thread; throw a TypeError for an unknown step.
const load = (reg: string, v: string): Step => ({ op: 'load', reg, var: v });
const store = (v: string, reg: string): Step => ({ op: 'store', var: v, reg });
const add = (reg: string, value: number): Step => ({ op: 'add', reg, value });
const write = (v: string, value: number): Step => ({
  op: 'write',
  var: v,
  value,
});
const lock = (name: string): Step => ({ op: 'lock', lock: name });
const unlock = (name: string): Step => ({ op: 'unlock', lock: name });
const increment = [load('r', 'x'), add('r', 1), store('x', 'r')];
const withdraw = (who: string): Step[] => [
  load('r', 'balance'),
  { op: 'skipIfLess', reg: 'r', value: 70, count: 3 },
  add('r', -70),
  store('balance', 'r'),
  write(`w${who}`, 1),
];

export function contracts(solve: (program: Program) => string[]) {
  it('unseen case 1: two unlocked increments', () =>
    expect(
      solve({ shared: { x: 0 }, threads: [increment, increment] }),
    ).toEqual(['x=1', 'x=2']));
  it('unseen case 2: two locked increments', () => {
    const locked = [lock('m'), ...increment, unlock('m')];
    expect(solve({ shared: { x: 0 }, threads: [locked, locked] })).toEqual([
      'x=2',
    ]);
  });
  it('unseen case 3: two withdrawals checked, then acted on', () =>
    expect(
      solve({
        shared: { balance: 100, wA: 0, wB: 0 },
        threads: [withdraw('A'), withdraw('B')],
      }),
    ).toEqual([
      'balance=30 wA=0 wB=1',
      'balance=30 wA=1 wB=0',
      'balance=30 wA=1 wB=1',
    ]));
  it('unseen case 4: one thread alone', () =>
    expect(solve({ shared: { x: 5 }, threads: [increment] })).toEqual(['x=6']));
  it('unseen case 5: three threads write one variable', () =>
    expect(
      solve({
        shared: { x: 0 },
        threads: [[write('x', 1)], [write('x', 2)], [write('x', 3)]],
      }),
    ).toEqual(['x=1', 'x=2', 'x=3']));
  it('unseen case 6: two locks taken in opposite orders', () =>
    expect(
      solve({
        shared: { x: 0 },
        threads: [
          [lock('m'), lock('n'), write('x', 1), unlock('n'), unlock('m')],
          [lock('n'), lock('m'), write('x', 2), unlock('m'), unlock('n')],
        ],
      }),
    ).toEqual(['stuck', 'x=1', 'x=2']));
  it('unseen case 7: a shared variable that does not exist', () =>
    expect(() => solve({ shared: {}, threads: [[load('r', 'y')]] })).toThrow(
      RangeError,
    ));
  it('unseen case 8: an unlock of a lock not held', () =>
    expect(() => solve({ shared: {}, threads: [[unlock('m')]] })).toThrow(
      RangeError,
    ));
  it('unseen case 9: more than 24 steps', () =>
    expect(() =>
      solve({
        shared: { x: 0 },
        threads: [Array(13).fill(write('x', 1)), Array(12).fill(write('x', 2))],
      }),
    ).toThrow(RangeError));
  it('unseen case 10: a skip past the end', () =>
    expect(() =>
      solve({
        shared: {},
        threads: [[{ op: 'skipIfLess', reg: 'r', value: 1, count: 2 }]],
      }),
    ).toThrow(RangeError));
  it('unseen case 11: an unknown step', () =>
    expect(() =>
      solve({
        shared: {},
        threads: [[{ op: 'yield' } as unknown as Step]],
      }),
    ).toThrow(TypeError));
}

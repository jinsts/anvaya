// The hidden cases, shared by contracts.ts (against a solution) and
// node.test.ts (against real Node, which checks the expected answers).
import type { Module, Stmt } from './queues';

export interface Case {
  title: string;
  program: Stmt[];
  module: Module;
  expected: string[];
}

const L = (log: string): Stmt => ({ log });

export const CASES: Case[] = [
  {
    title: 'synchronous code runs before every queue',
    program: [{ tick: [L('t')] }, L('a'), { promise: [L('p')] }, L('b')],
    module: 'commonjs',
    expected: ['a', 'b', 't', 'p'],
  },
  {
    title: 'every tick runs before any promise callback, even one queued later',
    program: [{ promise: [L('p1')] }, { tick: [L('t1')] }, { tick: [L('t2')] }],
    module: 'commonjs',
    expected: ['t1', 't2', 'p1'],
  },
  {
    title:
      'a tick queued by a promise callback waits for the promise queue to empty',
    program: [
      { promise: [L('p1'), { tick: [L('tp')] }] },
      { promise: [L('p2')] },
    ],
    module: 'commonjs',
    expected: ['p1', 'p2', 'tp'],
  },
  {
    title: 'a promise queued by a tick waits for the tick queue to empty',
    program: [{ tick: [L('t1'), { promise: [L('pt')] }] }, { tick: [L('t2')] }],
    module: 'commonjs',
    expected: ['t1', 't2', 'pt'],
  },
  {
    title: 'ticks queued by ticks run before promises',
    program: [
      { tick: [L('t1'), { tick: [L('t3')] }] },
      { promise: [L('p')] },
      { tick: [L('t2')] },
    ],
    module: 'commonjs',
    expected: ['t1', 't2', 't3', 'p'],
  },
  {
    title: 'queues empty between two immediates',
    program: [
      { immediate: [L('i1'), { promise: [L('p')] }, { tick: [L('t')] }] },
      { immediate: [L('i2')] },
    ],
    module: 'commonjs',
    expected: ['i1', 't', 'p', 'i2'],
  },
  {
    title: 'an immediate queued by an immediate runs after the others',
    program: [
      { immediate: [L('i1'), { immediate: [L('i3')] }] },
      { immediate: [L('i2')] },
    ],
    module: 'commonjs',
    expected: ['i1', 'i2', 'i3'],
  },
  {
    title: 'in an ES module, the main body’s promises run before its ticks',
    program: [{ tick: [L('t')] }, { promise: [L('p')] }, L('s')],
    module: 'esm',
    expected: ['s', 'p', 't'],
  },
  {
    title:
      'in an ES module, a tick queued by a promise still runs after the promise queue',
    program: [
      { promise: [L('p1'), { tick: [L('tp')] }, { promise: [L('p3')] }] },
      { tick: [L('t')] },
      { promise: [L('p2')] },
    ],
    module: 'esm',
    expected: ['p1', 'p2', 'p3', 't', 'tp'],
  },
];

import { expect, it } from 'vitest';
import type { Module, Stmt } from './queues';
import { CASES, type Case } from './cases';
// solve(program, module) returns the order of the program's logs. Statements
// log, queue a process.nextTick callback, a promise callback or a
// setImmediate callback. After the main body and after every immediate, Node
// empties the nextTick queue, then the promise queue, and repeats until both
// are empty; immediates run one at a time in the order queued. In an ES module
// the promise queue is emptied once before the nextTick queue right after the
// main body. Throw a RangeError for an unknown module type or statement.
export function contracts(
  solve: (program: Stmt[], module?: Module) => string[],
) {
  const check = (c: Case) =>
    expect(solve(c.program, c.module)).toEqual(c.expected);
  it('unseen case 1: synchronous code runs before every queue', () =>
    check(CASES[0]!));
  it('unseen case 2: every tick runs before any promise callback, even one queued later', () =>
    check(CASES[1]!));
  it('unseen case 3: a tick queued by a promise callback waits for the promise queue to empty', () =>
    check(CASES[2]!));
  it('unseen case 4: a promise queued by a tick waits for the tick queue to empty', () =>
    check(CASES[3]!));
  it('unseen case 5: ticks queued by ticks run before promises', () =>
    check(CASES[4]!));
  it('unseen case 6: queues empty between two immediates', () =>
    check(CASES[5]!));
  it('unseen case 7: an immediate queued by an immediate runs after the others', () =>
    check(CASES[6]!));
  it('unseen case 8: in an ES module, the main body’s promises run before its ticks', () =>
    check(CASES[7]!));
  it('unseen case 9: in an ES module, a tick queued by a promise still runs after the promise queue', () =>
    check(CASES[8]!));
  it('unseen case 10: refuses unknown statements and module types', () => {
    expect(() => solve([{ wait: [] } as unknown as Stmt])).toThrow(RangeError);
    expect(() => solve([], 'amd' as Module)).toThrow(/module/);
  });
}

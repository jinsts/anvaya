import { expect, it } from 'vitest';
import type { Op } from './hb';
// solve(trace, caps) returns the data races in one execution as pairs of
// trace indices [earlier, later], sorted. Happens before is the transitive
// closure of: each goroutine's operations in trace order; a go statement
// before the first operation of the goroutine it starts; the kth send on a
// channel before the kth receive; the kth receive before the (k+C)th send,
// for capacity C (default 0); a close before a receive that has no send of
// its own and comes after the close; each unlock of a mutex before the next
// lock. Two accesses to one variable from different goroutines, at least
// one a write, race if neither happens before the other. Goroutine 0 runs
// from the start. Throw a RangeError for a goroutine that runs before a go
// statement starts it, one started twice, an unknown operation, a receive
// with no send and no earlier close, a send on or close of a closed
// channel, a lock of a held mutex, an unlock of a free one, or a capacity
// that is not a whole number of at least 0.
type Solve = (trace: Op[], caps?: Record<string, number>) => [number, number][];
const w = (g: number, x: string): Op => ({ g, op: 'write', x });
const r = (g: number, x: string): Op => ({ g, op: 'read', x });
const go = (g: number, child: number): Op => ({ g, op: 'go', child });
const send = (g: number, ch: string): Op => ({ g, op: 'send', ch });
const recv = (g: number, ch: string): Op => ({ g, op: 'recv', ch });
const close = (g: number, ch: string): Op => ({ g, op: 'close', ch });
const lock = (g: number, m: string): Op => ({ g, op: 'lock', m });
const unlock = (g: number, m: string): Op => ({ g, op: 'unlock', m });

export function contracts(solve: Solve) {
  it('unseen case 1: one goroutine never races with itself', () =>
    expect(solve([w(0, 'x'), r(0, 'x'), w(0, 'x')])).toEqual([]));

  it('unseen case 2: a go statement orders what came before it, not after', () => {
    expect(solve([w(0, 'x'), go(0, 1), r(1, 'x')])).toEqual([]);
    expect(solve([go(0, 1), w(0, 'x'), r(1, 'x')])).toEqual([[1, 2]]);
  });

  it('unseen case 3: an unbuffered receive orders the receiver’s past before the send completes', () => {
    const trace = [go(0, 1), w(1, 'x'), recv(1, 'c'), send(0, 'c'), r(0, 'x')];
    expect(solve(trace)).toEqual([]);
    expect(solve(trace, { c: 2 })).toEqual([[1, 4]]);
  });

  it('unseen case 4: capacity 2: the first receive orders the third send', () => {
    const trace = [
      go(0, 1),
      send(0, 's'),
      send(0, 's'),
      w(1, 'x'),
      recv(1, 's'),
      send(0, 's'),
      r(0, 'x'),
    ];
    expect(solve(trace, { s: 2 })).toEqual([]);
    expect(solve(trace, { s: 3 })).toEqual([[3, 6]]);
  });

  it('unseen case 5: a close orders a receive that finds the channel closed', () =>
    expect(
      solve([
        go(0, 1),
        w(1, 'x'),
        close(1, 'done'),
        recv(0, 'done'),
        r(0, 'x'),
      ]),
    ).toEqual([]));

  it('unseen case 6: a mutex orders writes made under it, not one made outside', () => {
    const locked = [
      go(0, 1),
      lock(1, 'm'),
      w(1, 'x'),
      unlock(1, 'm'),
      lock(0, 'm'),
      w(0, 'x'),
      unlock(0, 'm'),
    ];
    expect(solve(locked)).toEqual([]);
    expect(solve([...locked, w(1, 'x')])).toEqual([[5, 7]]);
  });

  it('unseen case 7: reads do not race; unordered writes race with each read and write', () =>
    expect(
      solve([go(0, 1), r(0, 'y'), r(1, 'y'), w(1, 'x'), r(0, 'x'), w(0, 'x')]),
    ).toEqual([
      [3, 4],
      [3, 5],
    ]));

  it('unseen case 8: refuses goroutines that run unstarted or start twice, and unknown operations', () => {
    expect(() => solve([r(1, 'x')])).toThrow(RangeError);
    expect(() => solve([go(0, 1), go(0, 1)])).toThrow(RangeError);
    expect(() => solve([{ g: 0, op: 'yield' } as unknown as Op])).toThrow(
      RangeError,
    );
  });

  it('unseen case 9: refuses impossible channel and mutex operations and capacities', () => {
    expect(() => solve([recv(0, 'c')])).toThrow(RangeError);
    expect(() => solve([recv(0, 'c'), close(0, 'c')])).toThrow(RangeError);
    expect(() => solve([close(0, 'c'), send(0, 'c')])).toThrow(RangeError);
    expect(() => solve([close(0, 'c'), close(0, 'c')])).toThrow(RangeError);
    expect(() => solve([lock(0, 'm'), lock(0, 'm')])).toThrow(RangeError);
    expect(() => solve([unlock(0, 'm')])).toThrow(RangeError);
    expect(() => solve([send(0, 'c'), recv(0, 'c')], { c: 1.5 })).toThrow(
      RangeError,
    );
  });
}

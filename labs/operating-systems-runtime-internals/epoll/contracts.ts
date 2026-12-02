import { expect, it } from 'vitest';
import type { Mode, Outcome, Tick } from './readiness';
// solve(ticks, mode, chunk) runs a readiness loop. In each tick, the bytes
// listed arrive on their descriptors; then epoll_wait reports descriptors in
// name order, and each reported descriptor's handler reads at most `chunk`
// bytes (all of them when chunk is Infinity). Level-triggered ('level'):
// report every descriptor with unread bytes. Edge-triggered ('edge'): report a
// descriptor only if bytes arrived on it since its last report. Return each
// tick's reports as { fd, read } and the bytes left per descriptor in name
// order. Throw a RangeError for a chunk that is not a positive whole number
// or Infinity, or an arrival that is not a whole number of bytes from 0, and
// a TypeError for an unknown mode.
const ticks = (...t: Tick[]) => t;

export function contracts(
  solve: (ticks: Tick[], mode: Mode, chunk: number) => Outcome,
) {
  it('unseen case 1: level-triggered reads until empty', () =>
    expect(solve(ticks({ x: 2500 }, {}, {}), 'level', 1000)).toEqual({
      ticks: [
        [{ fd: 'x', read: 1000 }],
        [{ fd: 'x', read: 1000 }],
        [{ fd: 'x', read: 500 }],
      ],
      left: { x: 0 },
    }));
  it('unseen case 2: edge-triggered reports once', () =>
    expect(solve(ticks({ x: 2500 }, {}, {}), 'edge', 1000)).toEqual({
      ticks: [[{ fd: 'x', read: 1000 }], [], []],
      left: { x: 1500 },
    }));
  it('unseen case 3: new data re-arms an edge', () =>
    expect(solve(ticks({ x: 2500 }, {}, { x: 10 }), 'edge', 1000)).toEqual({
      ticks: [[{ fd: 'x', read: 1000 }], [], [{ fd: 'x', read: 1000 }]],
      left: { x: 510 },
    }));
  it('unseen case 4: an edge handler that drains', () =>
    expect(solve(ticks({ x: 2500 }, {}), 'edge', Infinity)).toEqual({
      ticks: [[{ fd: 'x', read: 2500 }], []],
      left: { x: 0 },
    }));
  it('unseen case 5: reports in name order', () =>
    expect(solve(ticks({ z: 5, y: 5 }), 'level', 10)).toEqual({
      ticks: [
        [
          { fd: 'y', read: 5 },
          { fd: 'z', read: 5 },
        ],
      ],
      left: { y: 0, z: 0 },
    }));
  it('unseen case 6: zero bytes do not arm an edge', () =>
    expect(solve(ticks({ x: 100 }, { x: 0 }), 'edge', 50)).toEqual({
      ticks: [[{ fd: 'x', read: 50 }], []],
      left: { x: 50 },
    }));
  it('unseen case 7: a chunk of zero', () =>
    expect(() => solve(ticks({ x: 1 }), 'level', 0)).toThrow(RangeError));
  it('unseen case 8: negative bytes arrive', () =>
    expect(() => solve(ticks({ x: -1 }), 'level', 1)).toThrow(RangeError));
  it('unseen case 9: an unknown mode', () =>
    expect(() => solve(ticks({ x: 1 }), 'oneshot' as Mode, 1)).toThrow(
      TypeError,
    ));
}

import { expect, it } from 'vitest';
// solve(ports, frames, ageing) runs a learning switch with ports numbered
// from 1. Frames arrive in order, each with a time in seconds (never
// decreasing), the port it arrived on, and source and destination MAC
// addresses ("02:00:00:00:00:01"). Before each frame, forget every entry
// whose last frame came `ageing` seconds or more ago. Then record the
// source on the arrival port at this time. Then send the frame: to every
// other port if the destination is a group address (the first octet's
// lowest bit is 1) or not in the table; nowhere if the destination's port is
// the arrival port; otherwise to that port. Return each frame's ports in
// ascending order and the final table, by address, as
// { address, port, seen }. Refuse with a RangeError: fewer than 2 ports, a
// non-positive ageing time, a port that does not exist, a time that
// decreases, an address that is not six lowercase hex pairs, and a group
// source address.
type Frame = { at: number; port: number; source: string; destination: string };
type Entry = { address: string; port: number; seen: number };
type Solve = (
  ports: number,
  frames: Frame[],
  ageing: number,
) => { out: number[][]; table: Entry[] };
const P = '02:00:00:00:00:1';
const [Q, R, S, T] = ['a', 'b', 'c', 'd'].map((x) => P + x) as [
  string,
  string,
  string,
  string,
];
const f = (at: number, port: number, source: string, destination: string) => ({
  at,
  port,
  source,
  destination,
});
export function contracts(solve: Solve) {
  it('unseen case 1', () =>
    expect(solve(4, [f(0, 2, Q, R)], 60)).toEqual({
      out: [[1, 3, 4]],
      table: [{ address: Q, port: 2, seen: 0 }],
    }));
  it('unseen case 2', () =>
    expect(
      solve(3, [f(0, 1, Q, 'ff:ff:ff:ff:ff:ff'), f(1, 2, R, Q)], 60).out,
    ).toEqual([[2, 3], [1]]));
  it('unseen case 3', () =>
    expect(solve(2, [f(0, 1, Q, R), f(1, 1, R, Q)], 60).out).toEqual([
      [2],
      [],
    ]));
  it('unseen case 4', () =>
    expect(
      solve(
        3,
        [f(0, 1, Q, R), f(1, 2, R, Q), f(2, 3, Q, R), f(3, 2, R, Q)],
        60,
      ),
    ).toEqual({
      out: [[2, 3], [1], [2], [3]],
      table: [
        { address: Q, port: 3, seen: 2 },
        { address: R, port: 2, seen: 3 },
      ],
    }));
  it('unseen case 5', () =>
    expect(
      solve(
        3,
        [f(0, 1, Q, R), f(5, 2, R, Q), f(12, 3, S, Q), f(13, 3, S, R)],
        10,
      ),
    ).toEqual({
      out: [[2, 3], [1], [1, 2], [2]],
      table: [
        { address: R, port: 2, seen: 5 },
        { address: S, port: 3, seen: 13 },
      ],
    }));
  it('unseen case 6', () =>
    expect(
      solve(3, [f(0, 1, Q, R), f(0, 2, R, Q), f(10, 1, Q, R)], 10).out,
    ).toEqual([[2, 3], [1], [2, 3]]));
  it('unseen case 7', () =>
    expect(
      solve(5, [f(0, 4, T, '33:33:00:00:00:01'), f(1, 5, S, T)], 30).out,
    ).toEqual([[1, 2, 3, 5], [4]]));
  it('unseen case 8', () => {
    const ok = f(0, 1, Q, R);
    expect(() => solve(1, [ok], 60)).toThrow(RangeError);
    expect(() => solve(3, [ok], 0)).toThrow(RangeError);
    expect(() => solve(3, [f(0, 4, Q, R)], 60)).toThrow(RangeError);
    expect(() => solve(3, [f(2, 1, Q, R), ok], 60)).toThrow(RangeError);
    expect(() => solve(3, [f(0, 1, 'ff:ff:ff:ff:ff:ff', R)], 60)).toThrow(
      RangeError,
    );
    expect(() => solve(3, [f(0, 1, '02-00-00-00-00-1a', R)], 60)).toThrow(
      RangeError,
    );
  });
}

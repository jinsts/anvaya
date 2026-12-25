import { expect, it } from 'vitest';
// solve(rtt, bandwidth, request) times one HTTP request. rtt is the round-trip
// time in milliseconds and bandwidth the path's rate in megabits per second
// (1 Mbps carries 1,000 bits each millisecond). request is { setup, serverMs,
// bytes, warm?, window? }. Setup steps cost round trips before the request
// leaves: 'dns' 1, 'tcp' 1, 'tls12' 2, 'tls13' 1, 'tls13-0rtt' 0. The request
// then takes half a round trip to reach the server, which spends serverMs
// before it starts the response of `bytes` bytes. The response goes in rounds
// of 1,460-byte segments (the last may be shorter): the first round sends 10
// segments, or every segment if warm, each later round twice as many, and no
// round more than floor(window / 1460) segments. A round's segments leave back
// to back at the bandwidth; the next round leaves one round trip after the
// round began, or when its last segment has left, whichever is later. Each
// segment arrives half a round trip after it leaves. Return { firstByte, done }:
// when the first and the last segment arrive, in milliseconds from the start.
// Refuse with a RangeError: a round-trip time or bandwidth that is not a
// positive finite number, a negative server time, a size that is not a whole
// number of at least 1 byte, a window under 1,460 bytes or not whole, and an
// unknown setup step.
type Request = {
  setup: string[];
  serverMs: number;
  bytes: number;
  warm?: boolean;
  window?: number;
};
type Solve = (
  rtt: number,
  bandwidth: number,
  request: Request,
) => { firstByte: number; done: number };
const near = (
  got: { firstByte: number; done: number },
  firstByte: number,
  done: number,
) => {
  expect(got.firstByte).toBeCloseTo(firstByte, 6);
  expect(got.done).toBeCloseTo(done, 6);
};
export function contracts(solve: Solve) {
  // 100 Mbps puts one 1,460-byte segment on the wire in 0.1168 ms.
  it('unseen case 1', () =>
    near(
      solve(40, 100, { setup: ['tcp'], serverMs: 10, bytes: 1460 }),
      40 + 20 + 10 + 0.1168 + 20,
      40 + 20 + 10 + 0.1168 + 20,
    ));
  it('unseen case 2', () =>
    near(
      solve(40, 100, {
        setup: ['tcp', 'tls13-0rtt'],
        serverMs: 0,
        bytes: 1000,
      }),
      40 + 20 + 0.08 + 20,
      40 + 20 + 0.08 + 20,
    ));
  it('unseen case 3', () =>
    near(
      solve(30, 100, {
        setup: ['dns', 'tcp', 'tls12'],
        serverMs: 5,
        bytes: 14600,
      }),
      120 + 15 + 5 + 0.1168 + 15,
      120 + 15 + 5 + 1.168 + 15,
    ));
  it('unseen case 4', () =>
    // 11 segments: 10, then 1 a round trip later.
    near(
      solve(50, 100, { setup: [], serverMs: 0, bytes: 16060 }),
      25 + 0.1168 + 25,
      25 + 50 + 0.1168 + 25,
    ));
  it('unseen case 5', () =>
    near(
      solve(50, 100, { setup: [], serverMs: 0, bytes: 16060, warm: true }),
      25 + 0.1168 + 25,
      25 + 1.2848 + 25,
    ));
  it('unseen case 6', () =>
    // 2 Mbps: 10 segments take 58.4 ms, longer than the 10 ms round trip,
    // so the transfer is bandwidth-bound.
    near(
      solve(10, 2, { setup: [], serverMs: 0, bytes: 43800 }),
      5 + 5.84 + 5,
      5 + 175.2 + 5,
    ));
  it('unseen case 7', () =>
    // A 2,920-byte window lets 2 segments out per round trip.
    near(
      solve(100, 1000, {
        setup: [],
        serverMs: 0,
        bytes: 7300,
        warm: true,
        window: 3000,
      }),
      50 + 0.01168 + 50,
      50 + 200 + 0.01168 + 50,
    ));
  it('unseen case 8', () => {
    const ok = { setup: [], serverMs: 0, bytes: 100 };
    expect(() => solve(0, 10, ok)).toThrow(RangeError);
    expect(() => solve(10, Number.NaN, ok)).toThrow(RangeError);
    expect(() => solve(10, 10, { ...ok, serverMs: -2 })).toThrow(RangeError);
    expect(() => solve(10, 10, { ...ok, bytes: 0 })).toThrow(RangeError);
    expect(() => solve(10, 10, { ...ok, window: 1459 })).toThrow(RangeError);
    expect(() => solve(10, 10, { ...ok, setup: ['tls11'] })).toThrow(
      RangeError,
    );
  });
}

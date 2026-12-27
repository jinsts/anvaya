import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  INITIAL_WINDOW,
  MSS,
  PAGE,
  PAGE_BANDWIDTH,
  bdpBytes,
  fetchTiming,
  fibreMs,
  roundTripsToFirstByte,
  solve,
  transmissionMs,
  windowLimitMbps,
  type Request,
} from './model';
import { latencyExample } from './example';
import { flightsBeforeResponses, packets } from './capture';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('rounds.txt'), 'utf8');

describe('the recorded connection', () => {
  it('waited the round trips the model counts', () => {
    // Two requests over one connection: the first pays for the handshake.
    expect(flightsBeforeResponses(recorded)).toEqual([
      roundTripsToFirstByte(['tcp']),
      roundTripsToFirstByte([]),
    ]);
    expect(roundTripsToFirstByte(['tcp'])).toBe(2);
    expect(recorded).toContain('# client received 1000 and 1000 bytes');
    expect(packets(recorded).map((p) => `${p.from} ${p.what}`)).toEqual([
      'client SYN',
      'server SYN-ACK',
      'client ACK',
      'client GET / HTTP/1.1, 63 bytes',
      'server ACK',
      'server HTTP/1.1 200 OK, 1125 bytes',
      'client ACK',
      'client GET / HTTP/1.1, 63 bytes',
      'server HTTP/1.1 200 OK, 1125 bytes',
    ]);
  });

  it('started with the initial window the model uses', () => {
    expect(recorded).toMatch(
      new RegExp(
        `# new connection, before any data\\ncwnd:${INITIAL_WINDOW}\\n`,
      ),
    );
    expect(recorded).toContain(`mss ${MSS}`);
  });
});

describe('the book’s numbers', () => {
  const book: Request = { setup: ['tcp'], serverMs: 40, bytes: 65536 };
  // The book's timeline leaves transmission out; a huge bandwidth does too.
  const instant = 1e9;

  it('reproduces the 64 KB fetch on a new and a reused connection', () => {
    const cold = fetchTiming(56, instant, book);
    expect(cold.rounds).toEqual([10, 20, 15]);
    expect(cold.firstByte).toBeCloseTo(152, 3);
    expect(cold.done).toBeCloseTo(264, 3);
    const warm = fetchTiming(56, instant, { ...book, setup: [], warm: true });
    expect(warm.rounds).toEqual([45]);
    expect(warm.done).toBeCloseTo(96, 3);
  });

  it('counts the same rounds with 1,448-byte segments', () => {
    // The layers lesson measured 1,448 bytes per segment with timestamps.
    const rounds = (bytes: number, mss: number) => {
      let left = Math.ceil(bytes / mss);
      let n = 0;
      for (let cwnd = INITIAL_WINDOW; left > 0; cwnd *= 2, n++) left -= cwnd;
      return n;
    };
    expect(Math.ceil(PAGE.bytes / 1448)).toBe(Math.ceil(PAGE.bytes / MSS));
    expect(rounds(PAGE.bytes, 1448)).toBe(rounds(PAGE.bytes, MSS));
    expect(rounds(65536, 1448)).toBe(3);
    expect(fetchTiming(56, instant, book).rounds).toHaveLength(3);
  });

  it('adds transmission time at the book’s 5 Mbps', () => {
    const cold = fetchTiming(56, 5, book);
    // The last round carries 65,536 − 30 × 1,460 = 21,736 bytes.
    expect(cold.done).toBeCloseTo(236 + transmissionMs(21736, 5) + 28, 9);
    expect(cold.done).toBeCloseTo(298.8, 1);
  });

  it('reproduces the window and bandwidth-delay examples', () => {
    expect(windowLimitMbps(16 * 1024, 100)).toBeCloseTo(1.31, 2);
    expect(bdpBytes(10, 100) / 1024).toBeCloseTo(122.1, 1);
    expect(transmissionMs(10e6 / 8, 1)).toBe(10000);
    expect(transmissionMs(10e6 / 8, 100)).toBe(100);
  });

  it('reproduces the fibre round trips of Table 1-1', () => {
    expect(Math.round(2 * fibreMs(5585))).toBe(56);
    expect(Math.round(2 * fibreMs(15993))).toBe(160);
    expect(Math.round(2 * fibreMs(4148))).toBe(41);
    expect((2 * fibreMs(40075)) / 2).toBeCloseTo(200.4, 1);
  });
});

describe('the running request', () => {
  it('spends its time as the lesson says', () => {
    const near = fetchTiming(20, PAGE_BANDWIDTH, PAGE);
    const far = fetchTiming(150, PAGE_BANDWIDTH, PAGE);
    expect(near.rounds).toEqual([10, 20, 6]);
    expect(near.firstByte).toBeCloseTo(100.2336, 4);
    expect(near.done).toBeCloseTo(141.184, 4);
    expect(far.done).toBeCloseTo(921.184, 4);
    // Phases tile the timeline with no gaps.
    for (const t of [near, far]) {
      t.phases.forEach((p, i) => {
        expect(p.start).toBe(i === 0 ? 0 : t.phases[i - 1]!.end);
      });
      expect(t.phases.at(-1)!.end).toBe(t.done);
    }
  });

  it('gains little from more bandwidth once round trips dominate', () => {
    const done = (rtt: number, bw: number) => fetchTiming(rtt, bw, PAGE).done;
    expect(done(150, 5) / done(150, 1000)).toBeLessThan(1.02);
    expect(done(20, 1) / done(20, 50)).toBeGreaterThan(3);
    // Never faster with less bandwidth or more latency.
    for (const rtt of [5, 20, 80, 150])
      for (const bw of [1, 2, 5, 10, 50, 100, 1000]) {
        expect(done(rtt, bw * 2)).toBeLessThanOrEqual(done(rtt, bw));
        expect(done(rtt * 2, bw)).toBeGreaterThan(done(rtt, bw));
      }
  });

  it('prints the example the lesson shows', () => {
    expect(latencyExample()).toBe(
      [
        'RTT 20 ms: first byte 100.2 ms, done 141.2 ms, rounds 10+20+6 (dns 20.0 ms, tcp 20.0 ms, tls13 20.0 ms, request 10.0 ms, server 20.0 ms, response 51.2 ms)',
        'RTT 150 ms: first byte 620.2 ms, done 921.2 ms, rounds 10+20+6 (dns 150.0 ms, tcp 150.0 ms, tls13 150.0 ms, request 75.0 ms, server 20.0 ms, response 376.2 ms)',
        'at 1000 Mbps instead: done 140.1 ms and 920.1 ms',
        'BDP of 100 Mbps over 150 ms: 1875000 bytes',
        'a 64 KiB window over 150 ms allows 3.50 Mbps',
      ].join('\n'),
    );
  });
});

describe('handshakes, windows and rounds', () => {
  const base: Request = { setup: ['tcp'], serverMs: 0, bytes: 1000 };

  it('counts each setup step’s round trips', () => {
    const first = (setup: Request['setup']) =>
      solve(100, 1e9, { ...base, setup }).firstByte;
    expect(first(['tcp'])).toBeCloseTo(200, 3);
    expect(first(['tcp', 'tls12'])).toBeCloseTo(400, 3);
    expect(first(['tcp', 'tls13'])).toBeCloseTo(300, 3);
    expect(first(['tcp', 'tls13-0rtt'])).toBeCloseTo(200, 3);
    expect(first(['dns', 'tcp', 'tls13'])).toBeCloseTo(400, 3);
    expect(roundTripsToFirstByte(['dns', 'tcp', 'tls12'])).toBe(5);
  });

  it('gives the README its example and card 01 its answer', () => {
    const readme = solve(10, 1000, {
      setup: ['tcp'],
      serverMs: 2,
      bytes: 1000,
    });
    expect(readme.firstByte).toBeCloseTo(22.008, 9);
    expect(readme.done).toBeCloseTo(22.008, 9);
    const card = fetchTiming(80, 100, {
      setup: ['tcp', 'tls12'],
      serverMs: 0,
      bytes: 30 * MSS,
    });
    expect(card.rounds).toEqual([10, 20]);
    expect(card.firstByte).toBeCloseTo(320.1168, 9);
    expect(card.done).toBeCloseTo(402.336, 9);
    // Card 02: an initial window of 4 adds one round to the book's fetch.
    expect([4, 8, 16, 17].reduce((a, b) => a + b)).toBe(Math.ceil(65536 / MSS));
  });

  it('caps each round by the receive window', () => {
    const t = fetchTiming(100, 1e9, {
      ...base,
      bytes: 20 * MSS,
      window: 4 * MSS + 100,
      warm: true,
    });
    expect(t.rounds).toEqual([4, 4, 4, 4, 4]);
    // The handshake, half a round trip out, four more rounds, half back.
    expect(t.done).toBeCloseTo(100 + 50 + 4 * 100 + 50, 3);
  });

  it('becomes bandwidth-bound when a round takes longer than a round trip', () => {
    // 1 Mbps: 10 segments take 116.8 ms to send, longer than 20 ms.
    const t = fetchTiming(20, 1, { ...base, bytes: 30 * MSS });
    expect(t.rounds).toEqual([10, 20]);
    expect(t.done).toBeCloseTo(20 + 10 + transmissionMs(30 * MSS, 1) + 10, 9);
  });

  it('agrees with a segment-by-segment reference on random requests', () => {
    let seed = 11;
    const next = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const steps = ['dns', 'tcp', 'tls12', 'tls13', 'tls13-0rtt'] as const;
    for (let i = 0; i < 300; i++) {
      const rtt = 1 + Math.floor(next() * 200);
      const bw = [1, 3, 10, 100, 1000][Math.floor(next() * 5)]!;
      const request: Request = {
        setup: steps.filter(() => next() < 0.4),
        serverMs: Math.floor(next() * 50),
        bytes: 1 + Math.floor(next() * 200_000),
        warm: next() < 0.3,
        ...(next() < 0.3
          ? { window: MSS * (1 + Math.floor(next() * 40)) }
          : {}),
      };
      // Reference: walk segment by segment. A round's segments leave back to
      // back; the next round leaves one round trip after the round began, or
      // when the last segment of the round has left, whichever is later.
      const setupMs =
        request.setup.reduce(
          (n, s) =>
            n + { dns: 1, tcp: 1, tls12: 2, tls13: 1, 'tls13-0rtt': 0 }[s],
          0,
        ) * rtt;
      let start = setupMs + rtt / 2 + request.serverMs;
      let cwnd = request.warm ? Infinity : 10;
      const cap = request.window ? Math.floor(request.window / MSS) : Infinity;
      let left = request.bytes;
      let lastArrival = 0;
      let firstArrival = -1;
      while (left > 0) {
        let clock = start;
        for (let k = 0; k < Math.min(cwnd, cap) && left > 0; k++) {
          const size = Math.min(MSS, left);
          clock += (size * 8) / (bw * 1000);
          left -= size;
          lastArrival = clock + rtt / 2;
          if (firstArrival < 0) firstArrival = lastArrival;
        }
        start = Math.max(start + rtt, clock);
        cwnd *= 2;
      }
      const got = solve(rtt, bw, request);
      expect(got.firstByte).toBeCloseTo(firstArrival, 6);
      expect(got.done).toBeCloseTo(lastArrival, 6);
    }
  });

  it('refuses impossible inputs', () => {
    expect(() => solve(0, 10, base)).toThrow('round-trip time');
    expect(() => solve(10, -1, base)).toThrow('bandwidth');
    expect(() => solve(10, Infinity, base)).toThrow(RangeError);
    expect(() => solve(10, 10, { ...base, bytes: 0 })).toThrow('whole number');
    expect(() => solve(10, 10, { ...base, bytes: 1.5 })).toThrow(RangeError);
    expect(() => solve(10, 10, { ...base, serverMs: -1 })).toThrow(RangeError);
    expect(() => solve(10, 10, { ...base, window: 1000 })).toThrow('window');
    expect(() => solve(10, 10, { ...base, setup: ['quic' as never] })).toThrow(
      'unknown setup step',
    );
    expect(() => bdpBytes(0, 10)).toThrow(RangeError);
    expect(() => fibreMs(-5)).toThrow(RangeError);
  });
});

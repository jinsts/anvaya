// Latency and bandwidth: where the time of one HTTP request goes. Setup
// round trips (DNS, TCP and TLS), the request's trip to the server, the
// server's own time, then the response, sent in slow-start rounds whose
// length is a round trip, or the time to transmit the round when that is
// longer. Times are in milliseconds, bandwidth in megabits per second.
// No loss and no queues: the model gives a lower bound.

/**
 * Bytes of payload in one TCP segment on a 1,500-byte Ethernet link without
 * TCP options, as HPBN counts; with timestamps, Linux carries 1,448.
 */
export const MSS = 1460;
/** Segments a new connection may send before its first ACK (RFC 6928). */
export const INITIAL_WINDOW = 10;
/** Light in fibre covers about 200 km every millisecond. */
export const FIBRE_KM_PER_MS = 200;

export type Setup = 'dns' | 'tcp' | 'tls12' | 'tls13' | 'tls13-0rtt';

/** Round trips each setup step costs before the request can be sent. */
export const SETUP_ROUND_TRIPS: Readonly<Record<Setup, number>> = {
  dns: 1,
  tcp: 1,
  tls12: 2,
  tls13: 1,
  'tls13-0rtt': 0,
};

export interface Request {
  readonly setup: readonly Setup[];
  /** The server's time to produce the response. */
  readonly serverMs: number;
  /** Response size in bytes. */
  readonly bytes: number;
  /** A reused connection whose congestion window is already open. */
  readonly warm?: boolean;
  /** The most unacknowledged bytes the receiver allows (its window). */
  readonly window?: number;
}

export interface Phase {
  readonly name: Setup | 'request' | 'server' | 'response';
  readonly start: number;
  readonly end: number;
}

export interface Timing {
  /** When the first byte of the response arrives at the client. */
  readonly firstByte: number;
  /** When the last byte arrives. */
  readonly done: number;
  /** Segments the server sends in each round. */
  readonly rounds: readonly number[];
  readonly phases: readonly Phase[];
}

const positive = (x: number, what: string) => {
  if (!(x > 0) || !Number.isFinite(x))
    throw new RangeError(`${what} must be a positive number`);
};

/** Times one request over a path with this round-trip time and bandwidth. */
export function fetchTiming(
  rtt: number,
  bandwidth: number,
  request: Request,
): Timing {
  positive(rtt, 'the round-trip time');
  positive(bandwidth, 'the bandwidth');
  const { setup, serverMs, bytes, warm = false, window } = request;
  if (!(serverMs >= 0) || !Number.isFinite(serverMs))
    throw new RangeError('the server time must be zero or more');
  if (!Number.isInteger(bytes) || bytes < 1)
    throw new RangeError(
      'the response must be a whole number of bytes, at least 1',
    );
  if (window !== undefined && (!Number.isInteger(window) || window < MSS))
    throw new RangeError(
      `the window must be a whole number of bytes, at least ${MSS}`,
    );
  const phases: Phase[] = [];
  let t = 0;
  for (const step of setup) {
    if (!Object.hasOwn(SETUP_ROUND_TRIPS, step))
      throw new RangeError(`unknown setup step: ${String(step)}`);
    phases.push({
      name: step,
      start: t,
      end: (t += SETUP_ROUND_TRIPS[step] * rtt),
    });
  }
  phases.push({ name: 'request', start: t, end: (t += rtt / 2) });
  phases.push({ name: 'server', start: t, end: (t += serverMs) });
  const responseStart = t;
  const bitsPerMs = bandwidth * 1000;
  const windowSegments =
    window === undefined ? Infinity : Math.floor(window / MSS);
  let cwnd = warm ? Infinity : INITIAL_WINDOW;
  let left = bytes;
  let firstByte = NaN;
  const rounds: number[] = [];
  for (;;) {
    const segments = Math.min(cwnd, windowSegments, Math.ceil(left / MSS));
    const sent = Math.min(segments * MSS, left);
    const transmit = (sent * 8) / bitsPerMs;
    if (rounds.length === 0)
      firstByte = t + (Math.min(MSS, sent) * 8) / bitsPerMs + rtt / 2;
    rounds.push(segments);
    left -= sent;
    if (left === 0) {
      t += transmit + rtt / 2;
      break;
    }
    t += Math.max(rtt, transmit);
    cwnd *= 2;
  }
  phases.push({ name: 'response', start: responseStart, end: t });
  return { firstByte, done: t, rounds, phases };
}

/** The lab contract: when the first byte and the last byte arrive. */
export function solve(
  rtt: number,
  bandwidth: number,
  request: Request,
): { firstByte: number; done: number } {
  const { firstByte, done } = fetchTiming(rtt, bandwidth, request);
  return { firstByte, done };
}

/** Round trips before the first response byte: setup, then the request. */
export function roundTripsToFirstByte(setup: readonly Setup[]): number {
  return setup.reduce((n, step) => n + SETUP_ROUND_TRIPS[step], 0) + 1;
}

/** One-way propagation time through this much fibre. */
export function fibreMs(km: number): number {
  positive(km, 'the distance');
  return km / FIBRE_KM_PER_MS;
}

/** Time to put this many bytes on a link of this bandwidth. */
export function transmissionMs(bytes: number, bandwidth: number): number {
  positive(bandwidth, 'the bandwidth');
  return (bytes * 8) / (bandwidth * 1000);
}

/** Bandwidth-delay product: the bytes in flight that fill the path. */
export function bdpBytes(bandwidth: number, rtt: number): number {
  positive(bandwidth, 'the bandwidth');
  positive(rtt, 'the round-trip time');
  return (bandwidth * 1e6 * (rtt / 1000)) / 8;
}

/** The fastest rate a window allows: one window per round trip, in Mbps. */
export function windowLimitMbps(window: number, rtt: number): number {
  positive(window, 'the window');
  positive(rtt, 'the round-trip time');
  return (window * 8) / (rtt / 1000) / 1e6;
}

/** The running request: an HTTPS page fetch over a new connection. */
export const PAGE: Request = {
  setup: ['dns', 'tcp', 'tls13'],
  serverMs: 20,
  bytes: 50 * 1024,
};
export const PAGE_BANDWIDTH = 50;
export const PAGE_RTTS = [20, 150] as const;

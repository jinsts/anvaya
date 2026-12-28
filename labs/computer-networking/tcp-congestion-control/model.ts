// How a TCP sender guesses what the network can take. `Reno` follows RFC 5681
// in whole segments, one event per round trip. `CubicWindow` follows RFC 9438.
// `sawtooth` runs either through a slow link with a queue. Left out: delayed
// ACKs, the segments sent during recovery, an application or a receiver that
// limits the sender, other traffic, HyStart and fast convergence.

/** What happened to the segments of one round trip. */
export type RoundEvent =
  /** All were acknowledged. */
  | 'acked'
  /** One was lost, and duplicate ACKs told the sender. */
  | 'loss'
  /** The retransmission timer ran out. */
  | 'timeout';

export interface Congestion {
  /** Congestion window: segments that may be unacknowledged. */
  cwnd: number;
  /** Slow start threshold; null until something was lost. */
  ssthresh: number | null;
}

export const INITIAL_WINDOW = 10;

export class Reno {
  private cwnd: number;
  private ssthresh = Infinity;
  /** The segment being repeated has already timed out once. */
  private waiting = false;

  constructor(initial = INITIAL_WINDOW) {
    if (!Number.isInteger(initial) || initial < 1)
      throw new RangeError('A window holds at least one segment');
    this.cwnd = initial;
  }

  get state(): Congestion {
    const { cwnd, ssthresh } = this;
    return { cwnd, ssthresh: ssthresh === Infinity ? null : ssthresh };
  }

  acked(): void {
    this.waiting = false;
    // Slow start: one more segment for each acknowledged one. After that,
    // congestion avoidance: one more for the whole round trip.
    if (this.cwnd < this.ssthresh)
      this.cwnd = Math.min(2 * this.cwnd, this.ssthresh);
    else this.cwnd += 1;
  }

  loss(): void {
    this.waiting = false;
    this.ssthresh = this.half();
    this.cwnd = this.ssthresh;
  }

  timeout(): void {
    // A segment that times out again says nothing new about the network.
    if (!this.waiting) this.ssthresh = this.half();
    this.waiting = true;
    this.cwnd = 1;
  }

  private half(): number {
    return Math.max(2, Math.floor(this.cwnd / 2));
  }
}

export function solve(
  events: RoundEvent[],
  initial = INITIAL_WINDOW,
): Congestion[] {
  const sender = new Reno(initial);
  return events.map((event) => {
    sender[event]();
    return sender.state;
  });
}

export const CUBIC = { c: 0.4, beta: 0.7 };

/** RFC 9438's window after a loss, in segments; times in seconds. */
export class CubicWindow {
  private readonly k: number;
  private estimate: number;
  private readonly most: number;
  cwnd: number;

  /** Starts right after a loss at a window of `most` segments. */
  constructor(most: number) {
    this.most = most;
    this.cwnd = Math.max(2, most * CUBIC.beta);
    this.k = Math.cbrt((most - this.cwnd) / CUBIC.c);
    this.estimate = this.cwnd;
  }

  /** One round trip of acknowledgements, `since` seconds after the loss. */
  acked(since: number, rtt: number): void {
    const cubic = CUBIC.c * (since + rtt - this.k) ** 3 + this.most;
    // What Reno would reach with CUBIC's smaller reduction.
    const alpha =
      this.estimate >= this.most
        ? 1
        : (3 * (1 - CUBIC.beta)) / (1 + CUBIC.beta);
    this.estimate += alpha;
    this.cwnd = Math.max(
      this.estimate,
      this.cwnd,
      Math.min(cubic, 1.5 * this.cwnd),
    );
  }
}

/** Round trips to send this many segments, starting at a window. */
export function roundsFor(segments: number, initial = INITIAL_WINDOW): number {
  const sender = new Reno(initial);
  let rounds = 0;
  for (let left = segments; left > 0; rounds++) {
    left -= sender.state.cwnd;
    sender.acked();
  }
  return rounds;
}

export type LossBased = 'reno' | 'cubic';

/** Seconds and round trips until the window is back where it was lost. */
export function recovery(algorithm: LossBased, most: number, rtt: number) {
  let rounds = 0;
  if (algorithm === 'reno') {
    const sender = new Reno(most);
    sender.loss();
    for (; sender.state.cwnd < most; rounds++) sender.acked();
  } else {
    const window = new CubicWindow(most);
    for (; window.cwnd < most - 0.5; rounds++) window.acked(rounds * rtt, rtt);
  }
  return { rounds, seconds: rounds * rtt };
}

/** The window as a share of the one that was lost, once per `every` s. */
export function shares(
  algorithm: LossBased,
  most: number,
  rtt: number,
  seconds: number,
  every: number,
): { at: number; share: number }[] {
  const reno = new Reno(most);
  reno.loss();
  const cubic = new CubicWindow(most);
  const points = [];
  const perPoint = Math.round(every / rtt);
  for (let round = 0; round * rtt <= seconds; round++) {
    const cwnd = algorithm === 'reno' ? reno.state.cwnd : cubic.cwnd;
    if (round % perPoint === 0)
      points.push({ at: round * rtt, share: cwnd / most });
    reno.acked();
    cubic.acked(round * rtt, rtt);
  }
  return points;
}

export interface Link {
  /** Time the link needs for one segment, in ms. */
  segment: number;
  /** Segments the queue takes, and with them the link. */
  room: number;
  /** Round trip in ms while the queue is empty. */
  base: number;
}

/**
 * From one loss to the next: the window right after a loss and right before
 * the following one, and the time in ms between the two.
 */
export function sawtooth(algorithm: LossBased, link: Link) {
  const most = link.room;
  const reno = new Reno(most);
  reno.loss();
  const cubic = new CubicWindow(most);
  const window = () =>
    algorithm === 'reno' ? reno.state.cwnd : Math.floor(cubic.cwnd);
  const least = window();
  let ms = 0;
  while (window() < most) {
    // Everything in flight waits in the queue: that is the round trip.
    const rtt = Math.max(link.base, window() * link.segment);
    reno.acked();
    cubic.acked(ms / 1000, rtt / 1000);
    ms += rtt;
  }
  return { most, least, ms };
}

/** The lesson's connection: four rounds, a loss, more rounds, a timeout. */
export const STORY: RoundEvent[] = [
  ...Array<RoundEvent>(3).fill('acked'),
  'loss',
  ...Array<RoundEvent>(8).fill('acked'),
];
export const AFTER_TIMEOUT: RoundEvent[] = [
  'acked',
  'acked',
  'timeout',
  ...Array<RoundEvent>(9).fill('acked'),
];
/** 1 Gbps over 100 ms with segments of 1,000 bytes, as in the BDP example. */
export const LONG_PATH = { most: 12_500, rtt: 0.1 };
/** The recorded bottleneck: frames of 1,054 bytes at 10 Mbit/s. */
export const RECORDED: Link = {
  segment: (1054 * 8) / 10_000,
  room: 57,
  base: 0.1,
};

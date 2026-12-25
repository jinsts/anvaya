// How a TCP sender decides that a segment is lost. `RetransmissionTimer`
// computes the timeout as RFC 6298 does. `transfer` sends numbered segments to
// a receiver that acknowledges each one at once, and repeats a lost one after
// three duplicate ACKs or when the timer runs out. If several are lost, a real
// sender repeats more as ACKs return; this one waits again for each. Left out: windows and
// congestion control, delayed and selective acknowledgements, and every loss
// but the first sending of a segment.

export interface Estimate {
  /** Smoothed round-trip time and its variation; null before a sample. */
  srtt: number | null;
  rttvar: number | null;
  /** The retransmission timeout, all in milliseconds. */
  rto: number;
}

export const INITIAL_RTO = 1000;
export const MAX_RTO = 60_000;
/** RFC 6298 rounds a computed timeout up to a second, Linux to 200 ms. */
export const MIN_RTO = { rfc: 1000, linux: 200 };

export class RetransmissionTimer {
  private srtt: number | null = null;
  private rttvar: number | null = null;
  private rto = INITIAL_RTO;

  private readonly minimum: number;

  constructor(minimum = MIN_RTO.rfc) {
    this.minimum = minimum;
  }

  get estimate(): Estimate {
    return { srtt: this.srtt, rttvar: this.rttvar, rto: this.rto };
  }

  /** The round-trip time of a segment that was sent only once. */
  sample(rtt: number): void {
    if (!(rtt > 0 && Number.isFinite(rtt)))
      throw new RangeError('A round-trip time is a positive number of ms');
    if (this.srtt === null || this.rttvar === null) {
      this.srtt = rtt;
      this.rttvar = rtt / 2;
    } else {
      // The variation uses the average from before this sample.
      this.rttvar += (Math.abs(this.srtt - rtt) - this.rttvar) / 4;
      this.srtt += (rtt - this.srtt) / 8;
    }
    // The RFC allows any clock; this one counts milliseconds.
    const timeout = this.srtt + Math.max(1, 4 * this.rttvar);
    this.rto = Math.min(MAX_RTO, Math.max(this.minimum, timeout));
  }

  /** The timer ran out: wait twice as long before the next try. */
  timeout(): void {
    this.rto = Math.min(MAX_RTO, this.rto * 2);
  }
}

/** A round trip in ms, one measured on a repeated segment, or a timeout. */
export type TimerEvent = number | { repeated: number } | 'timeout';

export function solve(events: TimerEvent[], minimum = MIN_RTO.rfc): Estimate[] {
  const timer = new RetransmissionTimer(minimum);
  return events.map((event) => {
    if (event === 'timeout') timer.timeout();
    else if (typeof event === 'number') timer.sample(event);
    // Karn's rule: nobody knows which copy was acknowledged, so learn nothing.
    return timer.estimate;
  });
}

export interface Wire {
  kind: 'data' | 'ack';
  /** First byte of a data segment, or the next byte an ACK asks for. */
  number: number;
  sentAt: number;
  arrivesAt: number;
  lost: boolean;
  /** Why a data segment was sent, or whether an ACK repeats the last one. */
  why: 'first' | 'fast' | 'timer' | 'new' | 'duplicate';
}

export interface Path {
  segments: number;
  size: number;
  rtt: number;
  /** Time between two segments of the first burst. */
  spacing: number;
  /** The timeout, counted from the last sending or new acknowledgement. */
  rto: number;
  /** Segments whose first copy is lost, counted from 1. */
  lose: number[];
}

/** Every segment and ACK until the sender knows that everything arrived. */
export function transfer(path: Path): Wire[] {
  const { segments, size, rtt, spacing, rto, lose } = path;
  if (!Number.isInteger(segments) || segments < 1)
    throw new RangeError('Send at least one segment');
  if (!(size > 0 && rtt > 0 && spacing > 0 && rto > rtt))
    throw new RangeError('The timeout must be longer than the round trip');
  if (lose.some((n) => !Number.isInteger(n) || n < 1 || n > segments))
    throw new RangeError('Only a segment that is sent can be lost');
  const wires: Wire[] = [];
  const end = 1 + segments * size;
  const queue: Wire[] = [];
  const put = (wire: Omit<Wire, 'arrivesAt'>) => {
    const sent = { ...wire, arrivesAt: wire.sentAt + rtt / 2 };
    wires.push(sent);
    if (!sent.lost) queue.push(sent);
  };
  for (let i = 0; i < segments; i++)
    put({
      kind: 'data',
      number: 1 + i * size,
      sentAt: i * spacing,
      lost: lose.includes(i + 1),
      why: 'first',
    });
  // The receiver keeps what arrives out of order and asks for the first gap.
  const held = new Set<number>();
  let wanted = 1;
  // The sender's side: everything below `acknowledged` has arrived.
  let acknowledged = 1;
  let duplicates = 0;
  let expires = (segments - 1) * spacing + rto;
  let wait = rto;
  while (acknowledged < end) {
    queue.sort((a, b) => a.arrivesAt - b.arrivesAt);
    const next = queue[0];
    if (!next || next.arrivesAt > expires) {
      wait *= 2;
      const at = expires;
      expires = at + wait;
      put({
        kind: 'data',
        number: acknowledged,
        sentAt: at,
        lost: false,
        why: 'timer',
      });
      continue;
    }
    queue.shift();
    const at = next.arrivesAt;
    if (next.kind === 'data') {
      const before = wanted;
      held.add(next.number);
      while (held.has(wanted)) wanted += size;
      put({
        kind: 'ack',
        number: wanted,
        sentAt: at,
        lost: false,
        why: wanted === before ? 'duplicate' : 'new',
      });
    } else if (next.number > acknowledged) {
      acknowledged = next.number;
      duplicates = 0;
      expires = Math.max(expires, at + wait);
    } else if (++duplicates === 3)
      put({
        kind: 'data',
        number: acknowledged,
        sentAt: at,
        lost: false,
        why: 'fast',
      });
  }
  return wires;
}

/** The lesson's path; its times are invented and round. */
export const PATH: Path = {
  segments: 6,
  size: 1000,
  rtt: 100,
  spacing: 20,
  rto: 300,
  lose: [],
};

/** Round trips of the lesson's chart: steady, one slow, and slower for good. */
export const TRIPS = [
  100, 104, 98, 102, 100, 97, 103, 100, 190, 101, 99, 103, 98, 100, 180, 184,
  178, 182, 180, 179, 183, 180, 181, 179,
];

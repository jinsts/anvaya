// What a capture says about each TCP connection in it. The model reads the
// packets in their order: who opened the connection, how long that took, how many
// bytes went each way, what was sent again, where the longest pause was, and
// how it ended. Left out: acknowledged numbers, windows, and sequence numbers that wrap.

export interface Packet {
  /** When it was captured, in ms. */
  at: number;
  /** An address with a port, as in 10.0.0.2:443. */
  from: string;
  to: string;
  /** As tcpdump prints them: S, S., ., P., F., R or R. (the dot means ACK). */
  flags: string;
  /** The number of its first byte. */
  seq: number;
  /** Bytes of data. */
  length: number;
}
export type End =
  'open' | 'closed' | 'refused' | 'client reset' | 'server reset';
export interface Connection {
  client: string;
  server: string;
  /** From the first SYN to the first SYN-ACK; null if one is not there. */
  connect: number | null;
  /** Different bytes from the client and from the server. */
  sent: number;
  received: number;
  /** Packets that brought nothing which their sender had not sent before. */
  repeated: number;
  /** The longest time between two packets that are more than an ACK, and who ended it. */
  pause: { ms: number; by: 'client' | 'server' } | null;
  end: End;
}

/** Ranges of numbers that were seen, sorted and without overlap. */
class Seen {
  private ranges: [number, number][] = [];
  /** Adds a range, and says how many of its numbers are new. */
  add(from: number, to: number): number {
    let fresh = to - from;
    const rest: [number, number][] = [];
    let [low, high] = [from, to];
    for (const [a, b] of this.ranges) {
      fresh -= Math.max(0, Math.min(b, to) - Math.max(a, from));
      if (b < from || a > to) rest.push([a, b]);
      else [low, high] = [Math.min(low, a), Math.max(high, b)];
    }
    this.ranges = [...rest, [low, high]];
    return fresh;
  }
}

interface Open {
  summary: Connection;
  syn: number | null;
  /** The last packet that was more than an ACK. */
  last: number | null;
  seen: { client: Seen; server: Seen };
  data: { client: Seen; server: Seen };
  fins: Set<string>;
}

export function solve(packets: Packet[]): Connection[] {
  const all: Open[] = [];
  const current = new Map<string, Open>();
  let now = -Infinity;
  for (const { at, from, to, flags, seq, length } of packets) {
    if (!(at >= now)) throw new RangeError('A capture is in order of time');
    if (!(Number.isInteger(length) && length >= 0))
      throw new RangeError('A packet has 0 bytes of data or more');
    now = at;
    const [syn, ack, fin, reset] = ['S', '.', 'F', 'R'].map((f) =>
      flags.includes(f),
    );
    const key = [from, to].sort().join(' ');
    let c = current.get(key);
    if (!c || (syn && !ack && c.summary.end !== 'open')) {
      const swapped = syn && ack;
      c = {
        summary: {
          client: swapped ? to : from,
          server: swapped ? from : to,
          connect: null,
          sent: 0,
          received: 0,
          repeated: 0,
          pause: null,
          end: 'open',
        },
        syn: null,
        last: null,
        seen: { client: new Seen(), server: new Seen() },
        data: { client: new Seen(), server: new Seen() },
        fins: new Set(),
      };
      current.set(key, c);
      all.push(c);
    }
    const { summary } = c;
    const side = from === summary.client ? 'client' : 'server';
    if (length > 0 || syn || fin || reset) {
      const ms = c.last === null ? -1 : at - c.last;
      if (ms > (summary.pause?.ms ?? -1)) summary.pause = { ms, by: side };
      c.last = at;
    }

    if (syn && !ack) c.syn ??= at;
    const answered = syn && ack;
    if (answered && c.syn !== null) summary.connect ??= at - c.syn;

    // A SYN and a FIN take a number each, in front of the data and behind it.
    const start = seq + (syn ? 1 : 0);
    if (length > 0) {
      const fresh = c.data[side].add(start, start + length);
      summary[side === 'client' ? 'sent' : 'received'] += fresh;
    }
    const size = length + (syn ? 1 : 0) + (fin ? 1 : 0);
    if (size > 0 && c.seen[side].add(seq, seq + size) === 0) summary.repeated++;

    if (fin) c.fins.add(side);
    if (summary.end !== 'open') continue;
    if (reset)
      summary.end =
        side === 'server' && c.syn !== null && summary.connect === null
          ? 'refused'
          : `${side} reset`;
    else if (c.fins.size === 2) summary.end = 'closed';
  }
  return all.map((c) => c.summary);
}

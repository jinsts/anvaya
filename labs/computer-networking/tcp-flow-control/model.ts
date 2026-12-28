// How a TCP receiver keeps a sender from overrunning it. `ReceiveWindow` is
// the receiver's side after RFC 9293, section 3.8.6, with the window field of
// RFC 7323. `stream` lets a sender obey it over a path with a delay. Left out:
// loss of data, congestion control, delayed ACKs, and the memory that a kernel
// counts for each packet besides its bytes.

export const MAX_FIELD = 65_535;
export const MAX_SHIFT = 14;

/** Shift that lets the 16-bit window field describe this buffer. */
export function shiftFor(buffer: number): number {
  let shift = 0;
  while (shift < MAX_SHIFT && Math.floor(buffer / 2 ** shift) > MAX_FIELD)
    shift++;
  return shift;
}

const count = (value: number, most: number, what: string) => {
  if (!Number.isInteger(value) || value < 1 || value > most)
    throw new RangeError(`${what} ${value} is not from 1 to ${most}`);
};

export interface Announced {
  /** Bytes that have arrived and that the program has not read. */
  held: number;
  /** Bytes the sender may still send. */
  window: number;
  /** The window as the header carries it, shifted right. */
  field: number;
}

export class ReceiveWindow {
  readonly shift: number;
  private readonly buffer: number;
  private readonly segment: number;
  private held = 0;
  private window: number;

  constructor(buffer: number, segment: number) {
    count(buffer, MAX_FIELD * 2 ** MAX_SHIFT, 'Buffer');
    count(segment, MAX_FIELD, 'Segment');
    this.buffer = buffer;
    this.segment = segment;
    this.window = buffer;
    this.shift = shiftFor(buffer);
  }

  get announced(): Announced {
    const { held, window, shift } = this;
    return { held, window, field: Math.floor(window / 2 ** shift) };
  }

  /** Bytes arrive and are kept for the program. */
  receive(bytes: number): void {
    count(bytes, this.window, 'Bytes received');
    this.held += bytes;
    // What was promised stays promised: only the part just used is gone.
    this.window -= bytes;
    this.open();
  }

  /** The program reads. Returns whether the window grew. */
  read(bytes: number): boolean {
    count(bytes, this.held, 'Bytes read');
    this.held -= bytes;
    return this.open();
  }

  /** Announces free space, but not in crumbs. */
  private open(): boolean {
    const free = this.buffer - this.held;
    const worthwhile = Math.min(this.buffer / 2, this.segment);
    if (free - this.window < worthwhile) return false;
    this.window = free;
    return true;
  }
}

export type WindowEvent = { receive: number } | { read: number };

export function solve(
  buffer: number,
  segment: number,
  events: WindowEvent[],
): Announced[] {
  const receiver = new ReceiveWindow(buffer, segment);
  return events.map((event) => {
    if ('receive' in event) receiver.receive(event.receive);
    else receiver.read(event.read);
    return receiver.announced;
  });
}

/** Most bytes a second that a window lets through, whatever the link. */
export const throughput = (window: number, rttMs: number) =>
  (window * 1000) / rttMs;

export interface Stream {
  segments: number;
  size: number;
  /** Receive buffer, in bytes. */
  buffer: number;
  rtt: number;
  /** Time the sender's link needs for one segment. */
  gap: number;
  /** When the program reads, and how many bytes at most. */
  reads: { at: number; bytes: number }[];
  /** Wait before the first probe of a closed window; doubles each time. */
  persist: number;
  /** Lose the first ACK that reopens a closed window. */
  loseUpdate?: boolean;
}

export interface Wire {
  from: 'sender' | 'receiver';
  kind: 'data' | 'probe' | 'ack' | 'update';
  /** First byte sent, or next byte wanted; counted from 0. */
  number: number;
  /** The window an ACK announces. */
  window: number;
  sentAt: number;
  arrivesAt: number;
  lost: boolean;
}

export interface Sample {
  at: number;
  held: number;
  window: number;
}

/** Everything sent, and the receiver's buffer after each change. */
export function stream(p: Stream): { wires: Wire[]; samples: Sample[] } {
  const total = p.segments * p.size;
  const receiver = new ReceiveWindow(p.buffer, p.size);
  const wires: Wire[] = [];
  const samples: Sample[] = [{ at: 0, ...pick(receiver) }];
  const queue: Wire[] = [];
  const reads = [...p.reads];
  let [next, acked, edge, linkFree] = [0, 0, p.buffer, 0];
  let wanted = 0;
  let probeAt = Infinity;
  let wait = p.persist;
  let lose = p.loseUpdate ?? false;
  const put = (
    from: Wire['from'],
    kind: Wire['kind'],
    number: number,
    sentAt: number,
    lost = false,
  ) => {
    const { window } = receiver.announced;
    const wire = {
      from,
      kind,
      number,
      window: from === 'sender' ? 0 : window,
      sentAt,
      arrivesAt: sentAt + p.rtt / 2,
      lost,
    };
    wires.push(wire);
    if (!lost) queue.push(wire);
  };
  for (let step = 0; step < 100_000; step++) {
    // The sender's next segment leaves when the link and the window allow it.
    const sendAt = next < total && next + p.size <= edge ? linkFree : Infinity;
    queue.sort((a, b) => a.arrivesAt - b.arrivesAt);
    const arrival = queue[0]?.arrivesAt ?? Infinity;
    const readAt = reads[0]?.at ?? Infinity;
    const at = Math.min(sendAt, arrival, readAt, probeAt);
    if (at === Infinity) break;
    if (at === arrival) {
      const wire = queue.shift()!;
      if (wire.from === 'receiver') {
        acked = Math.max(acked, wire.number);
        edge = Math.max(edge, wire.number + wire.window);
        linkFree = Math.max(linkFree, at);
        const stuck = next < total && acked === next && edge < next + p.size;
        if (!stuck) [probeAt, wait] = [Infinity, p.persist];
        else if (probeAt === Infinity) probeAt = at + wait;
      } else {
        if (wire.kind === 'data') {
          receiver.receive(p.size);
          wanted += p.size;
          samples.push({ at, ...pick(receiver) });
        }
        put('receiver', 'ack', wanted, at);
      }
    } else if (at === readAt) {
      const { held, window } = receiver.announced;
      const bytes = Math.min(held, reads.shift()!.bytes);
      if (bytes === 0) continue;
      const grew = receiver.read(bytes);
      samples.push({ at, ...pick(receiver) });
      if (!grew) continue;
      put('receiver', 'update', wanted, at, lose && window === 0);
      if (window === 0) lose = false;
    } else if (at === sendAt) {
      put('sender', 'data', next, at);
      next += p.size;
      linkFree = at + p.gap;
    } else {
      put('sender', 'probe', next, at);
      wait *= 2;
      probeAt = at + wait;
    }
  }
  return { wires, samples };
}

const pick = (receiver: ReceiveWindow) => {
  const { held, window } = receiver.announced;
  return { held, window };
};

/** The lesson's slow reader; its times and sizes are illustrative. */
export const SLOW_READER: Stream = {
  segments: 24,
  size: 1000,
  buffer: 8000,
  rtt: 20,
  gap: 10,
  persist: 200,
  reads: Array.from({ length: 32 }, (_, i) => ({
    at: 30 + 40 * i,
    bytes: 1000,
  })),
};

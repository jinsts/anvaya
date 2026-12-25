// TCP's connection states at both ends, after RFC 9293, section 3.10. A
// segment stays in flight until an event delivers or loses it, so either end
// can act in between. Sequence numbers start at 0 on both sides; a SYN and a
// FIN take one each. The model has no data, no windows and no clock: `expire`
// ends TIME-WAIT, `resend` stands for a retransmission timer. A segment with
// an old sequence number is answered with an ACK, and a RST is taken as valid.

export type State =
  | 'CLOSED'
  | 'LISTEN'
  | 'SYN-SENT'
  | 'SYN-RECEIVED'
  | 'ESTABLISHED'
  | 'FIN-WAIT-1'
  | 'FIN-WAIT-2'
  | 'CLOSING'
  | 'TIME-WAIT'
  | 'CLOSE-WAIT'
  | 'LAST-ACK';
export type Side = 'client' | 'server';
export type Kind = 'SYN' | 'SYN-ACK' | 'ACK' | 'FIN' | 'RST';
export interface Segment {
  kind: Kind;
  seq: number;
  /** The next number expected from the other side; null without an ACK. */
  ack: number | null;
}
export const ACTIONS = [
  'listen',
  'connect',
  'close',
  'abort',
  'receive',
  'expire',
  'lose',
  'resend',
] as const;
export type Action = (typeof ACTIONS)[number];
export type Event = [Side, Action];

export class Endpoint {
  state: State = 'CLOSED';
  /** What the other side sent and this one has not received, oldest first. */
  arriving: Segment[] = [];
  private next = 0;
  private expected = 0;
  private passive = false;
  peer!: Endpoint;

  /** Everything that decides what happens next. */
  view() {
    const { state, next, expected, passive, arriving } = this;
    return { state, next, expected, passive, arriving };
  }

  private send(
    kind: Kind,
    seq = this.next,
    ack: number | null = this.expected,
  ) {
    this.peer.arriving.push({ kind, seq, ack });
    if (kind === 'SYN' || kind === 'SYN-ACK' || kind === 'FIN')
      this.next = seq + 1;
  }

  act(action: Action): void {
    const { state } = this;
    const refuse = () => {
      throw new RangeError(`Cannot ${action} in ${state}`);
    };
    switch (action) {
      case 'listen':
        if (state !== 'CLOSED') return refuse();
        this.passive = true;
        this.state = 'LISTEN';
        return;
      case 'connect':
        if (state !== 'CLOSED') return refuse();
        this.passive = false;
        this.send('SYN', 0, null);
        this.state = 'SYN-SENT';
        return;
      case 'close':
        if (state === 'LISTEN' || state === 'SYN-SENT') this.state = 'CLOSED';
        else if (state === 'SYN-RECEIVED' || state === 'ESTABLISHED') {
          this.send('FIN');
          this.state = 'FIN-WAIT-1';
        } else if (state === 'CLOSE-WAIT') {
          this.send('FIN');
          this.state = 'LAST-ACK';
        } else refuse();
        return;
      case 'abort':
        if (state === 'CLOSED') return refuse();
        if (
          state === 'SYN-RECEIVED' ||
          state === 'ESTABLISHED' ||
          state === 'FIN-WAIT-1' ||
          state === 'FIN-WAIT-2' ||
          state === 'CLOSE-WAIT'
        )
          this.send('RST');
        this.state = 'CLOSED';
        return;
      case 'expire':
        if (state !== 'TIME-WAIT') return refuse();
        this.state = 'CLOSED';
        return;
      case 'resend':
        if (state === 'SYN-SENT') this.send('SYN', 0, null);
        else if (state === 'SYN-RECEIVED') this.send('SYN-ACK', 0);
        else if (
          state === 'FIN-WAIT-1' ||
          state === 'CLOSING' ||
          state === 'LAST-ACK'
        )
          this.send('FIN', this.next - 1);
        else refuse();
        return;
      case 'lose':
      case 'receive': {
        const segment = this.arriving.shift();
        if (!segment) throw new RangeError(`Nothing to ${action}`);
        if (action === 'receive') this.receive(segment);
      }
    }
  }

  private receive({ kind, seq, ack }: Segment): void {
    const reset = () =>
      this.send('RST', ack ?? 0, ack === null ? seq + 1 : null);
    switch (this.state) {
      case 'CLOSED':
        if (kind !== 'RST') reset();
        return;
      case 'LISTEN':
        if (kind === 'RST') return;
        if (ack !== null) return reset();
        this.expected = seq + 1;
        this.send('SYN-ACK', 0);
        this.state = 'SYN-RECEIVED';
        return;
      case 'SYN-SENT':
        if (ack !== null && ack !== this.next) {
          if (kind !== 'RST') reset();
          return;
        }
        if (kind === 'RST') {
          // Only a reset that acknowledges the SYN refuses it.
          if (ack !== null) this.state = 'CLOSED';
        } else if (kind === 'SYN-ACK') {
          this.expected = seq + 1;
          this.send('ACK');
          this.state = 'ESTABLISHED';
        } else if (kind === 'SYN') {
          this.expected = seq + 1;
          this.send('SYN-ACK', 0);
          this.state = 'SYN-RECEIVED';
        }
        return;
    }
    if (kind === 'RST') {
      this.state =
        this.state === 'SYN-RECEIVED' && this.passive ? 'LISTEN' : 'CLOSED';
      return;
    }
    // Both sides connected at once: the SYN-ACK answers this side's SYN.
    const crossed = this.state === 'SYN-RECEIVED' && kind === 'SYN-ACK';
    if (seq < this.expected && !crossed) return this.send('ACK');
    const finished = ack === this.next;
    if (this.state === 'SYN-RECEIVED' && ack! > 0) this.state = 'ESTABLISHED';
    else if (this.state === 'FIN-WAIT-1' && finished) this.state = 'FIN-WAIT-2';
    else if (this.state === 'CLOSING' && finished) this.state = 'TIME-WAIT';
    else if (this.state === 'LAST-ACK' && finished) this.state = 'CLOSED';
    if (kind !== 'FIN') return;
    this.expected = seq + 1;
    this.send('ACK');
    if (this.state === 'ESTABLISHED') this.state = 'CLOSE-WAIT';
    else if (this.state === 'FIN-WAIT-1') this.state = 'CLOSING';
    else if (this.state === 'FIN-WAIT-2') this.state = 'TIME-WAIT';
  }
}

export interface Step {
  event: Event;
  /** Segments this event delivered (or lost) and sent. */
  arrived: Segment | null;
  sent: Segment | null;
  states: [State, State];
}

/** Both ends, both CLOSED, with nothing in flight. */
export function connection() {
  const client = new Endpoint();
  const server = new Endpoint();
  client.peer = server;
  server.peer = client;
  return { client, server };
}

/** Runs the events in order, recording what each one did. */
export function run(events: Event[]): Step[] {
  const ends = connection();
  return events.map((event) => {
    const [side, action] = event;
    const end = ends[side];
    if (!end || !ACTIONS.includes(action))
      throw new RangeError(`Unknown event ${String(event)}`);
    const arrived =
      action === 'receive' || action === 'lose'
        ? (end.arriving[0] ?? null)
        : null;
    const before = end.peer.arriving.length;
    end.act(action);
    return {
      event,
      arrived,
      sent: end.peer.arriving[before] ?? null,
      states: [ends.client.state, ends.server.state],
    };
  });
}

/** The lab's contract: [client, server] after each event. */
export const solve = (events: Event[]): [State, State][] =>
  run(events).map((step) => step.states);

/** Whether each action is possible after these events. */
export function possible(events: Event[], side: Side): Action[] {
  return ACTIONS.filter((action) => {
    try {
      run([...events, [side, action]]);
      return true;
    } catch (error) {
      if (error instanceof RangeError) return false;
      throw error;
    }
  });
}

const LISTEN: Event[] = [['server', 'listen']];
/** The client connects and closes first, as in the recording. */
export const LIFE: Event[] = [
  ...LISTEN,
  ['client', 'connect'],
  ['server', 'receive'],
  ['client', 'receive'],
  ['server', 'receive'],
  ['client', 'close'],
  ['server', 'receive'],
  ['client', 'receive'],
  ['server', 'close'],
  ['client', 'receive'],
  ['server', 'receive'],
];
export const OPEN = LIFE.slice(0, 5);
/** The same close, but the client's last ACK is lost. */
export const LOST_ACK: Event[] = [
  ...LIFE.slice(0, -1),
  ['server', 'lose'],
  ['server', 'resend'],
  ['client', 'receive'],
  ['server', 'receive'],
];
/** The client connects and then aborts. */
export const ABORT: Event[] = [
  ...OPEN,
  ['client', 'abort'],
  ['server', 'receive'],
];
/** Nothing listens at the server's port. */
export const REFUSED: Event[] = [
  ['client', 'connect'],
  ['server', 'receive'],
  ['client', 'receive'],
];
/** Both close before either sees the other's FIN. */
export const BOTH_CLOSE: Event[] = [
  ...OPEN,
  ['client', 'close'],
  ['server', 'close'],
  ['server', 'receive'],
  ['client', 'receive'],
  ['server', 'receive'],
  ['client', 'receive'],
];

export interface Transition {
  from: State;
  /** An action, or the kind of segment that arrived. */
  cause: Action | Kind;
  sends: Kind | null;
  to: State;
}
/** Every state change of one connection, found by trying every action in
 * every situation, with at most `most` segments in flight to either end. */
export function transitions(most = 2): Transition[] {
  type Ends = ReturnType<typeof connection>;
  const copy = (ends: Ends): Ends => {
    const { client, server } = connection();
    Object.assign(client, structuredClone(ends.client.view()));
    Object.assign(server, structuredClone(ends.server.view()));
    return { client, server };
  };
  const found = new Map<string, Transition>();
  const seen = new Set<string>();
  const waiting = [connection()];
  for (let ends = waiting.pop(); ends; ends = waiting.pop())
    for (const side of ['client', 'server'] as const)
      for (const action of ACTIONS) {
        const after = copy(ends);
        const end = after[side];
        const { state: from, arriving } = ends[side];
        // One connection: an end that has sent or received opens no other.
        const used = ends[side].view().next + ends[side].view().expected > 0;
        if (used && (action === 'listen' || action === 'connect')) continue;
        const before = end.peer.arriving.length;
        try {
          end.act(action);
        } catch {
          continue;
        }
        const key = JSON.stringify([after.client.view(), after.server.view()]);
        if (end.peer.arriving.length <= most && !seen.has(key)) {
          seen.add(key);
          waiting.push(after);
        }
        if (from === end.state) continue;
        const cause = action === 'receive' ? arriving[0]!.kind : action;
        const sends = end.peer.arriving[before]?.kind ?? null;
        const change = { from, cause, sends, to: end.state };
        found.set(Object.values(change).join(' '), change);
      }
  return [...found.values()];
}

// A listening socket whose program accepts connections at given times. The
// kernel completes a handshake at once if its accept queue has room, and
// otherwise drops the SYN without a word. Times are in milliseconds.

/** Linux compares with "more than the backlog", so one more fits. */
export const room = (backlog: number): number => backlog + 1;

/** Linux 6.5 and later repeat the first SYNs of a connection every second. */
export const SYN_EVERY = 1000;

export interface Listener {
  backlog: number;
  /** A client gives up this long after its first SYN. */
  patience: number;
  /** When each client sends its first SYN. */
  arrivals: number[];
  /** When the program calls accept, in ascending order. */
  accepts: number[];
}

export interface Outcome {
  /** When the handshake was completed, or null if the client gave up. */
  connected: number | null;
  /** When accept returned this connection, or null if it never did. */
  accepted: number | null;
}

/** What happens to each client, in the order of `arrivals`. */
export function solve(listener: Listener): Outcome[] {
  const { backlog, patience, arrivals, accepts } = listener;
  if (!Number.isInteger(backlog) || backlog < 0)
    throw new RangeError('The backlog must be a whole number from 0');
  if (!(patience > 0)) throw new RangeError('Patience must be positive');
  if ([...arrivals, ...accepts].some((t) => !(t >= 0)))
    throw new RangeError('Times start at 0');
  if (accepts.some((t, i) => i > 0 && t < accepts[i - 1]!))
    throw new RangeError('The calls to accept must be in order');

  const outcomes = arrivals.map((): Outcome => ({
    connected: null,
    accepted: null,
  }));
  const queue: number[] = [];
  // Calls to accept that found the queue empty and wait for a connection.
  let waiting = 0;
  // At equal times the program comes first, and then the clients in order.
  const events = [
    ...accepts.map((at) => ({ at, client: -1 })),
    ...arrivals.flatMap((at, client) => syns(at, patience, client)),
  ].sort((a, b) => a.at - b.at || a.client - b.client);
  for (const { at, client } of events) {
    if (client < 0) {
      const next = queue.shift();
      if (next === undefined) waiting++;
      else outcomes[next]!.accepted = at;
      continue;
    }
    const outcome = outcomes[client]!;
    if (outcome.connected !== null) continue;
    if (waiting > 0) {
      waiting--;
      outcome.connected = outcome.accepted = at;
    } else if (queue.length < room(backlog)) {
      queue.push(client);
      outcome.connected = at;
    }
  }
  return outcomes;
}

/** The SYNs a client would send until it gives up. */
function syns(first: number, patience: number, client: number) {
  const sent: { at: number; client: number }[] = [];
  for (let at = first; at < first + patience; at += SYN_EVERY)
    sent.push({ at, client });
  return sent;
}

/** When a client's SYNs were dropped, for the lesson's figure. */
export const dropped = (listener: Listener, client: number): number[] => {
  const { connected } = solve(listener)[client]!;
  return syns(listener.arrivals[client]!, listener.patience, client)
    .map((syn) => syn.at)
    .filter((at) => connected === null || at < connected);
};

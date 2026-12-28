/**
 * A client keeps connections in a pool and uses them again. The server closes a
 * connection that has been idle for some time. Times are in ms on the client's
 * clock. Every packet needs `trip` to the other side, none is lost, and only
 * the server's reset tells the client that a request came too late.
 */
export interface Pool {
  /** At most so many connections at the same time. */
  size: number;
  /** The client closes a connection that has been idle for so long. */
  keep: number;
  /** The server does so too, counted from its last answer. */
  closesAfter: number;
  trip: number;
}
export interface Request {
  at: number;
  /** How long the server works on it. */
  takes: number;
  /** The client may send it a second time. */
  repeatable?: boolean;
}
export interface Result {
  /** When it goes out, on a new or a used connection. */
  sent: number;
  used: boolean;
  /** When the client knows the result. */
  done: number;
  result: 'answered' | 'reset' | 'repeated';
}

/** What happens to each request. They come in the order of their times. */
export function solve(pool: Pool, requests: Request[]): Result[] {
  const { size, keep, closesAfter, trip } = pool;
  if (!Number.isInteger(size) || size < 1)
    throw new RangeError('A pool has at least one connection');
  /** Since when each connection is free. An open one can be used again. */
  const connections: { free: number; open: boolean }[] = [];

  return requests.map(({ at, takes, repeatable = false }, i) => {
    if (i > 0 && at < requests[i - 1]!.at)
      throw new RangeError('Time runs backwards');
    // If all are busy, wait for the first one that is free again.
    const start =
      connections.length < size
        ? at
        : Math.max(at, Math.min(...connections.map((c) => c.free)));

    // The client closes a connection at `keep`. The server's goodbye arrives
    // one trip after it was sent, and the answer had needed the same time.
    const alive = connections.filter(
      (c) =>
        c.open &&
        c.free <= start &&
        start - c.free < Math.min(keep, closesAfter),
    );
    // Take the one that was used last.
    const old = alive.reduce<(typeof alive)[0] | undefined>(
      (best, c) => (best && best.free >= c.free ? best : c),
      undefined,
    );
    const answer = 2 * trip + takes;
    if (old && start + trip < old.free - trip + closesAfter) {
      old.free = start + answer;
      return { sent: start, used: true, done: old.free, result: 'answered' };
    }

    // One that is closed makes room for a new one.
    let place =
      old ?? connections.find((c) => c.free <= start && !alive.includes(c));
    if (!place) connections.push((place = { free: 0, open: false }));
    const setup = 2 * trip;
    if (!old) {
      place.open = true;
      place.free = start + setup + answer;
      const sent = start + setup;
      return { sent, used: false, done: place.free, result: 'answered' };
    }
    // Too late: the server has closed, and its goodbye is still under way.
    const reset = start + 2 * trip;
    place.open = repeatable;
    place.free = repeatable ? reset + setup + answer : reset;
    return {
      sent: start,
      used: true,
      done: place.free,
      result: repeatable ? 'repeated' : 'reset',
    };
  });
}

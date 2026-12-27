// How long a client waits for an answer that arrives in pieces. All times are
// in milliseconds after the client starts to wait.
export interface Limits {
  /** The longest wait for the next piece; it starts again with each one. */
  idle: number;
  /** The longest wait for the whole answer. */
  deadline: number;
}
export interface Wait {
  received: number;
  ended: number;
  why: 'complete' | 'idle timeout' | 'deadline';
}

/** `arrivals` are the times of the pieces, in order; the last completes it. */
export function wait(arrivals: number[], { idle, deadline }: Limits): Wait {
  let last = 0;
  for (const [received, at] of arrivals.entries()) {
    const limit = Math.min(last + idle, deadline);
    if (at > limit)
      return {
        received,
        ended: limit,
        why: limit === deadline ? 'deadline' : 'idle timeout',
      };
    last = at;
  }
  return { received: arrivals.length, ended: last, why: 'complete' };
}

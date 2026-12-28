/**
 * Which backend a load balancer chooses. On layer 4 it sees only connections and
 * chooses once for each. On layer 7 it reads the requests and chooses for every
 * one. All backends are healthy, and the balancer itself takes no time.
 */
export interface Backend {
  name: string;
  /** A backend with weight 2 should get twice as much. The default is 1. */
  weight?: number;
}
export interface Balancer {
  layer: 4 | 7;
  how: 'round robin' | 'least busy';
  backends: Backend[];
  /** Only on layer 7: a session stays with its backend. */
  sticky?: boolean;
}
export type Event =
  | {
      at: number;
      connection: string;
      /** How long the backend works on the request. */
      takes: number;
      session?: string;
    }
  | { at: number; connection: string; closes: true };

/** The name of the backend for every request, in the order of the events. */
export function solve(balancer: Balancer, events: Event[]): string[] {
  const { layer, how, backends, sticky = false } = balancer;
  const weights = backends.map((b) => b.weight ?? 1);
  if (backends.length === 0) throw new RangeError('No backend');
  if (weights.some((w) => !Number.isInteger(w) || w < 1))
    throw new RangeError('A weight is a whole number from 1 on');

  // Round robin with weights 2 and 1 goes a, a, b, a, a, b.
  const turns = weights.flatMap((w, i) => Array<number>(w).fill(i));
  let turn = 0;
  let last = -1;
  const connections = new Map<string, number>();
  const sessions = new Map<string, number>();
  const running: { until: number; backend: number }[] = [];

  function choose(now: number): number {
    if (how === 'round robin') return turns[turn++ % turns.length]!;
    // Least busy counts what this layer can see.
    const load = backends.map((_, i) =>
      layer === 4
        ? [...connections.values()].filter((b) => b === i).length
        : running.filter((r) => r.backend === i && r.until > now).length,
    );
    // Among equals, take turns: start behind the one chosen last.
    let best = -1;
    for (let k = 1; k <= backends.length; k++) {
      const i = (last + k) % backends.length;
      if (best < 0 || load[i]! * weights[best]! < load[best]! * weights[i]!)
        best = i;
    }
    return (last = best);
  }

  const chosen: string[] = [];
  let clock = -Infinity;
  for (const event of events) {
    if (event.at < clock) throw new RangeError('Time runs backwards');
    clock = event.at;
    if ('closes' in event) {
      connections.delete(event.connection);
      continue;
    }
    const known =
      layer === 4
        ? connections.get(event.connection)
        : sticky && event.session !== undefined
          ? sessions.get(event.session)
          : undefined;
    const backend = known ?? choose(event.at);
    if (layer === 4) connections.set(event.connection, backend);
    else if (event.session !== undefined) sessions.set(event.session, backend);
    running.push({ until: event.at + event.takes, backend });
    chosen.push(backends[backend]!.name);
  }
  return chosen;
}

export interface Bar {
  backend: string;
  arrives: number;
  starts: number;
  ends: number;
}
/** When each request is served, if a backend does one thing at a time. */
export function serve(
  chosen: string[],
  requests: { at: number; takes: number }[],
): Bar[] {
  const free = new Map<string, number>();
  return requests.map(({ at, takes }, i) => {
    const backend = chosen[i]!;
    const starts = Math.max(at, free.get(backend) ?? 0);
    free.set(backend, starts + takes);
    return { backend, arrives: at, starts, ends: starts + takes };
  });
}

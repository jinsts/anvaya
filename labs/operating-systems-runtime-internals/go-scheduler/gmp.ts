// Goroutines on Ps: local run queues and work stealing.
//
// Assumptions, from the design comment in the Go runtime's proc.go: a P
// (processor) holds the resources to run Go code and a local queue of
// runnable goroutines (Gs); an M (OS thread) must hold a P to run a G; a P
// whose queue is empty steals from another P. GOMAXPROCS sets the number of
// Ps. Here every goroutine is runnable from the start on the P that created
// it; a P runs its queue's oldest goroutine to the end; at each moment idle
// Ps act in index order, and one with an empty queue steals half (rounded
// up) of the waiting goroutines from the front of the longest other queue
// (ties to the lowest index), then runs the first it took. Left out: the
// global queue, preemption, the netpoller and system calls.

export interface G {
  name: string;
  /** Index of the P that created it. */
  p: number;
  /** Time units of CPU work. */
  work: number;
}

export interface Run {
  g: string;
  p: number;
  start: number;
  end: number;
  stolenFrom: number | null;
}

export interface Event {
  at: number;
  p: number;
  text: string;
  queues: string[][];
}

export function scheduleGs(
  gs: G[],
  procs: number,
  steal = true,
): { runs: Run[]; finish: number; events: Event[] } {
  if (!(Number.isInteger(procs) && procs >= 1))
    throw new RangeError('procs must be a whole number of at least 1');
  const names = new Set<string>();
  for (const g of gs) {
    if (names.has(g.name)) throw new RangeError(`Goroutine ${g.name} repeats`);
    names.add(g.name);
    if (!(Number.isInteger(g.p) && g.p >= 0 && g.p < procs))
      throw new RangeError(`${g.name} names no P ${g.p}`);
    if (!(Number.isInteger(g.work) && g.work >= 1))
      throw new RangeError('work must be a whole number of at least 1');
  }
  const queues: G[][] = Array.from({ length: procs }, () => []);
  for (const g of gs) queues[g.p]!.push(g);
  const busyUntil = Array.from({ length: procs }, () => 0);
  const stolen = new Map<string, number>();
  const runs: Run[] = [];
  const events: Event[] = [];
  const snapshot = () => queues.map((q) => q.map((g) => g.name));
  let now = 0;
  while (queues.some((q) => q.length)) {
    for (let p = 0; p < procs; p++) {
      if (busyUntil[p]! > now) continue;
      if (!queues[p]!.length && steal) {
        let victim = -1;
        for (let v = 0; v < procs; v++)
          if (
            v !== p &&
            queues[v]!.length > (victim < 0 ? 0 : queues[victim]!.length)
          )
            victim = v;
        if (victim >= 0) {
          const take = queues[victim]!.splice(
            0,
            Math.ceil(queues[victim]!.length / 2),
          );
          for (const g of take) stolen.set(g.name, victim);
          queues[p]!.push(...take);
          events.push({
            at: now,
            p,
            text: `P${p} steals ${take.map((g) => g.name).join(', ')} from P${victim}`,
            queues: snapshot(),
          });
        }
      }
      const g = queues[p]!.shift();
      if (!g) continue;
      runs.push({
        g: g.name,
        p,
        start: now,
        end: now + g.work,
        stolenFrom: stolen.get(g.name) ?? null,
      });
      busyUntil[p] = now + g.work;
      events.push({
        at: now,
        p,
        text: `P${p} runs ${g.name} until ${now + g.work}`,
        queues: snapshot(),
      });
    }
    const next = busyUntil.filter((t) => t > now);
    if (!next.length) break;
    now = Math.min(...next);
  }
  return { runs, finish: Math.max(0, ...runs.map((r) => r.end)), events };
}

/** Eight goroutines of 5 units, all created by the goroutine on P0. */
export const EXAMPLE: G[] = Array.from({ length: 8 }, (_, i) => ({
  name: `g${i + 1}`,
  p: 0,
  work: 5,
}));

export function gmpExample(): string {
  const show = (label: string, r: ReturnType<typeof scheduleGs>) =>
    `${label}: finish ${r.finish}; ${r.runs.map((x) => `${x.g}@P${x.p}`).join(' ')}`;
  return [
    show('4 Ps with stealing', scheduleGs(EXAMPLE, 4)),
    show('4 Ps without stealing', scheduleGs(EXAMPLE, 4, false)),
  ].join('\n');
}

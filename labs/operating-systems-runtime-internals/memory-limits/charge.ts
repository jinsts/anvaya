// A cgroup's memory against its limits, one allocation at a time.
//
// Assumptions, from the kernel's Control Group v2 page and its cgroup v1
// memory page: usage counts anonymous memory and page cache together. Going
// over memory.max starts reclaim; if reclaim cannot bring usage back to the
// limit, the OOM killer kills the group's process. Going over memory.high
// also starts reclaim and throttles the group, but never kills. Here page
// cache can always be reclaimed and anonymous memory never can (no swap);
// the process is killed outright, so later steps do not happen; a shell
// reports the kill as 128 + 9 = 137. Left out: dirty pages that must be
// written back first, kernel memory, several processes and which one the
// OOM killer picks, and limits that are briefly exceeded.

export interface Limits {
  /** memory.max in MiB. */
  max: number;
  /** memory.high in MiB, or null for none. */
  high: number | null;
}

export interface Step {
  kind: 'anon' | 'file';
  mib: number;
}

export type Event = 'ok' | 'reclaimed' | 'throttled' | 'killed';

export interface Result {
  steps: { event: Event; anon: number; file: number }[];
  /** memory.events counts: over high, about to go over max, OOM kills. */
  events: { high: number; max: number; oomKill: number };
  /** The status a shell would report: 0, or 137 after an OOM kill. */
  status: number;
}

export function charge(limits: Limits, steps: Step[]): Result {
  const { max, high } = limits;
  if (!(max > 0)) throw new RangeError('max must be positive');
  if (high !== null && !(high > 0 && high <= max))
    throw new RangeError('high must be positive and at most max');
  let anon = 0;
  let file = 0;
  const out: Result['steps'] = [];
  const events = { high: 0, max: 0, oomKill: 0 };
  for (const step of steps) {
    if (step.kind !== 'anon' && step.kind !== 'file')
      throw new RangeError(`Unknown kind ${String(step.kind)}`);
    if (!(step.mib > 0)) throw new RangeError('mib must be positive');
    if (step.kind === 'anon') anon += step.mib;
    else file += step.mib;
    let event: Event = 'ok';
    const reclaimTo = (target: number) => {
      const drop = Math.min(file, anon + file - target);
      if (drop > 0) {
        file -= drop;
        event = 'reclaimed';
      }
    };
    if (anon + file > max) {
      events.max++;
      reclaimTo(max);
      if (anon + file > max) {
        events.oomKill++;
        out.push({ event: 'killed', anon, file });
        return { steps: out, events, status: 137 };
      }
    }
    if (high !== null && anon + file > high) {
      events.high++;
      reclaimTo(high);
      if (anon + file > high) event = 'throttled';
    }
    out.push({ event, anon, file });
  }
  return { steps: out, events, status: 0 };
}

/** memory.max 100 MiB and memory.high 80 MiB, with cache read first. */
export const EXAMPLE = {
  limits: { max: 100, high: 80 } satisfies Limits,
  steps: [
    { kind: 'file', mib: 50 },
    { kind: 'anon', mib: 20 },
    { kind: 'anon', mib: 20 },
    { kind: 'anon', mib: 30 },
    { kind: 'anon', mib: 20 },
    { kind: 'anon', mib: 20 },
  ] satisfies Step[],
};

export function chargeExample(): string {
  const r = charge(EXAMPLE.limits, EXAMPLE.steps);
  const rows = r.steps.map(
    (s, i) =>
      `+${EXAMPLE.steps[i]!.mib} ${EXAMPLE.steps[i]!.kind}: ${s.event}, anon ${s.anon} file ${s.file}`,
  );
  return [
    ...rows,
    `status ${r.status}; high ${r.events.high}, max ${r.events.max}, oom_kill ${r.events.oomKill}`,
  ].join('\n');
}

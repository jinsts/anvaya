// The USE method's checklist: for every resource, check utilization,
// saturation and errors, and interpret each reading.
//
// Assumptions, from Brendan Gregg's USE Method page and its suggested
// interpretations: utilization is the share of each interval the resource was
// busy; saturation is extra work it could not service, such as a queue
// beyond its capacity, where any amount above zero can be a problem; errors
// are counts, where any is worth investigating. 100% utilization is usually a
// sign of a bottleneck, and beyond 70% can begin to be a problem; an average
// over a long interval can hide short bursts of 100%, so the peak interval is
// judged, not the average. Resources are checked in the checklist's order,
// and the first problem found may not be the only one. Left out: how each
// metric is read, and software resources.

export interface Reading {
  resource: string;
  /** Busy share of each interval, from 0 to 1. */
  utilization: number[];
  /** Extra work waiting, such as queue length beyond capacity. */
  saturation: number;
  errors: number;
}

export type Verdict = 'errors' | 'saturated' | 'busy' | 'high' | 'ok';

export interface Check {
  resource: string;
  average: number;
  peak: number;
  verdict: Verdict;
}

const round = (x: number) => Math.round(x * 1e6) / 1e6;

export function use(readings: Reading[]): {
  checks: Check[];
  first: string | null;
} {
  const seen = new Set<string>();
  const checks = readings.map((r) => {
    if (!r.resource) throw new RangeError('Every resource needs a name');
    if (seen.has(r.resource))
      throw new RangeError(`Resource ${r.resource} repeats`);
    seen.add(r.resource);
    if (r.utilization.length === 0)
      throw new RangeError(`No utilization samples for ${r.resource}`);
    if (r.utilization.some((u) => !(u >= 0 && u <= 1)))
      throw new RangeError('utilization must be between 0 and 1');
    if (!(r.saturation >= 0))
      throw new RangeError('saturation must not be negative');
    if (!(r.errors >= 0)) throw new RangeError('errors must not be negative');
    const average = round(
      r.utilization.reduce((a, b) => a + b, 0) / r.utilization.length,
    );
    const peak = Math.max(...r.utilization);
    const verdict: Verdict =
      r.errors > 0
        ? 'errors'
        : r.saturation > 0
          ? 'saturated'
          : peak >= 1
            ? 'busy'
            : peak >= 0.7
              ? 'high'
              : 'ok';
    return { resource: r.resource, average, peak, verdict };
  });
  return {
    checks,
    first: checks.find((c) => c.verdict !== 'ok')?.resource ?? null,
  };
}

/** serve's host, checked in order: CPUs, memory, disk, network. */
export const EXAMPLE: Reading[] = [
  {
    resource: 'cpu',
    utilization: [0.45, 0.5, 0.4, 0.55],
    saturation: 0,
    errors: 0,
  },
  {
    resource: 'memory',
    utilization: [0.62, 0.62, 0.63, 0.62],
    saturation: 0,
    errors: 0,
  },
  {
    resource: 'disk',
    utilization: [0.3, 1, 0.35, 0.3],
    saturation: 0,
    errors: 0,
  },
  {
    resource: 'network',
    utilization: [0.2, 0.2, 0.25, 0.2],
    saturation: 0,
    errors: 3,
  },
];

export function useExample(): string {
  const { checks, first } = use(EXAMPLE);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return [
    ...checks.map(
      (c) =>
        `${c.resource}: average ${pct(c.average)}, peak ${pct(c.peak)}: ${c.verdict}`,
    ),
    `first problem: ${first}`,
  ].join('\n');
}

/** use.c's phases as CPU readings: saturation is runnable threads beyond
 * the CPUs, the checklist's "r > CPU count". */
export function recordedReadings(run: {
  cpus: number;
  phases: { busyThreads: number; utilizationPct: number; runnable: number }[];
}): Reading[] {
  return run.phases.map((p) => ({
    resource: `cpu with ${p.busyThreads} busy threads`,
    utilization: [Math.min(1, p.utilizationPct / 100)],
    saturation: Math.max(0, Math.round((p.runnable - run.cpus) * 100) / 100),
    errors: 0,
  }));
}

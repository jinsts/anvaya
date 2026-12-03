// A summary of G1's pauses from its -Xlog:gc lines.
//
// Assumptions, from the HotSpot GC tuning guide for JDK 21: G1 collects the
// young generation in Young pauses; when the old generation fills past a
// threshold it starts concurrent marking with a Concurrent Start young
// pause, finishes it with Remark and Cleanup pauses, and then reclaims old
// regions in Mixed young pauses after a Prepare Mixed one; a Full pause is
// the fallback. Each pause line ends with heap use before and after, the
// heap's size, and the pause in milliseconds. Lines that are not pauses are
// ignored. Percentiles are nearest-rank.

export type PauseKind =
  | 'young'
  | 'concurrent-start'
  | 'prepare-mixed'
  | 'mixed'
  | 'remark'
  | 'cleanup'
  | 'full';

export interface Pause {
  gc: number;
  kind: PauseKind;
  beforeMb: number;
  afterMb: number;
  pauseMs: number;
}

export interface Summary {
  pauses: Pause[];
  counts: Partial<Record<PauseKind, number>>;
  medianMs: number;
  p99Ms: number;
  maxMs: number;
  totalMs: number;
}

const KINDS: [RegExp, PauseKind][] = [
  [/^Pause Young \(Normal\)/, 'young'],
  [/^Pause Young \(Concurrent Start\)/, 'concurrent-start'],
  [/^Pause Young \(Prepare Mixed\)/, 'prepare-mixed'],
  [/^Pause Young \(Mixed\)/, 'mixed'],
  [/^Pause Remark/, 'remark'],
  [/^Pause Cleanup/, 'cleanup'],
  [/^Pause Full/, 'full'],
];

const LINE =
  /GC\((\d+)\) (Pause .*?) (\d+)M->(\d+)M\(\d+M\) (\d+(?:\.\d+)?)ms\s*$/;

export function summarize(lines: string[]): Summary {
  const pauses: Pause[] = [];
  for (const line of lines) {
    const m = LINE.exec(line);
    if (!m) continue;
    const kind = KINDS.find(([re]) => re.test(m[2]!))?.[1];
    if (!kind) throw new RangeError(`Unknown pause: ${m[2]}`);
    pauses.push({
      gc: Number(m[1]),
      kind,
      beforeMb: Number(m[3]),
      afterMb: Number(m[4]),
      pauseMs: Number(m[5]),
    });
  }
  const counts: Summary['counts'] = {};
  for (const p of pauses) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
  const sorted = pauses.map((p) => p.pauseMs).sort((a, b) => a - b);
  const rank = (q: number) =>
    sorted.length ? sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)]! : 0;
  return {
    pauses,
    counts,
    medianMs: rank(0.5),
    p99Ms: rank(0.99),
    maxMs: sorted.at(-1) ?? 0,
    totalMs: Math.round(sorted.reduce((a, b) => a + b, 0) * 1000) / 1000,
  };
}

/** An illustrative log: young pauses, then one concurrent cycle. */
export const EXAMPLE = [
  '[0.100s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 30M->12M(64M) 2.000ms',
  '[0.300s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 40M->20M(64M) 3.000ms',
  '[0.500s][info][gc] GC(2) Pause Young (Concurrent Start) (G1 Evacuation Pause) 45M->30M(64M) 4.000ms',
  '[0.501s][info][gc] GC(3) Concurrent Mark Cycle',
  '[0.540s][info][gc] GC(3) Pause Remark 33M->33M(64M) 1.500ms',
  '[0.560s][info][gc] GC(3) Pause Cleanup 34M->34M(64M) 0.100ms',
  '[0.570s][info][gc] GC(3) Concurrent Mark Cycle 69.000ms',
  '[0.700s][info][gc] GC(4) Pause Young (Prepare Mixed) (G1 Evacuation Pause) 50M->32M(64M) 3.500ms',
  '[0.900s][info][gc] GC(5) Pause Young (Mixed) (G1 Evacuation Pause) 48M->22M(64M) 5.000ms',
];

export function g1Example(): string {
  const s = summarize(EXAMPLE);
  return [
    s.pauses
      .map((p) => `${p.kind} ${p.pauseMs} ms (${p.beforeMb}->${p.afterMb} MB)`)
      .join('; '),
    `${s.pauses.length} pauses, median ${s.medianMs} ms, p99 ${s.p99Ms} ms, total ${s.totalMs} ms`,
  ].join('\n');
}

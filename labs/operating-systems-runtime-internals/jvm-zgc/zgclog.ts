// A summary of generational ZGC's pauses from its -Xlog:gc,gc+phases lines.
//
// Assumptions, from JEP 439: generational ZGC collects a young generation
// (minor collections) and, in major collections, the old generation as
// well, doing the work concurrently, with application pauses "typically
// shorter than one millisecond". Its phase log marks each generation's
// pauses with "y:" (a minor collection's young generation), "Y:" (a major
// collection's young generation) or "O:" (the old generation): Pause Mark
// Start, Pause Mark End and Pause Relocate Start. Lines for concurrent
// phases ("Concurrent Mark 4.096ms") give work done while the program runs.
// A collection counts once, on the line that ends it with heap use before
// and after. Other lines are ignored. Percentiles are nearest-rank.

export interface ZPause {
  gc: number;
  generation: 'young' | 'old';
  kind: 'mark-start' | 'mark-end' | 'relocate-start';
  ms: number;
}

export interface ZSummary {
  pauses: ZPause[];
  minor: number;
  major: number;
  maxMs: number;
  p99Ms: number;
  totalMs: number;
  /** Time spent in concurrent phases, while the program ran. */
  concurrentMs: number;
}

const PAUSE =
  /GC\((\d+)\) ([YyO]): Pause (Mark Start|Mark End|Relocate Start)\b.*? (\d+(?:\.\d+)?)ms\s*$/;
const COLLECTION = /GC\(\d+\) (Minor|Major) Collection .*->/;
const CONCURRENT = /GC\(\d+\) [YyO]: Concurrent .*? (\d+(?:\.\d+)?)ms\s*$/;
const KIND = {
  'Mark Start': 'mark-start',
  'Mark End': 'mark-end',
  'Relocate Start': 'relocate-start',
} as const;

export function summarizeZ(lines: string[]): ZSummary {
  const pauses: ZPause[] = [];
  let minor = 0;
  let major = 0;
  let concurrent = 0;
  for (const line of lines) {
    const p = PAUSE.exec(line);
    if (p) {
      pauses.push({
        gc: Number(p[1]),
        generation: p[2] === 'O' ? 'old' : 'young',
        kind: KIND[p[3] as keyof typeof KIND],
        ms: Number(p[4]),
      });
      continue;
    }
    const k = CONCURRENT.exec(line);
    if (k) {
      concurrent += Number(k[1]);
      continue;
    }
    const c = COLLECTION.exec(line);
    if (c) {
      if (c[1] === 'Minor') minor++;
      else major++;
    } else if (/\bPause\b/.test(line) && /\][[]gc/.test(line))
      throw new RangeError(`Unknown pause line: ${line}`);
  }
  const sorted = pauses.map((p) => p.ms).sort((a, b) => a - b);
  const rank = (q: number) =>
    sorted.length ? sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)]! : 0;
  return {
    pauses,
    minor,
    major,
    maxMs: sorted.at(-1) ?? 0,
    p99Ms: rank(0.99),
    totalMs: Math.round(sorted.reduce((a, b) => a + b, 0) * 1000) / 1000,
    concurrentMs: Math.round(concurrent * 1000) / 1000,
  };
}

/** An illustrative log: one major collection, then one minor. */
export const EXAMPLE = [
  '[0.200s][info][gc,phases] GC(0) Y: Pause Mark Start (Major) 0.020ms',
  '[0.205s][info][gc,phases] GC(0) Y: Pause Mark End 0.015ms',
  '[0.207s][info][gc,phases] GC(0) Y: Concurrent Mark 2.500ms',
  '[0.210s][info][gc,phases] GC(0) Y: Pause Relocate Start 0.012ms',
  '[0.230s][info][gc,phases] GC(0) O: Pause Mark End 0.011ms',
  '[0.260s][info][gc,phases] GC(0) O: Pause Relocate Start 0.014ms',
  '[0.280s][info][gc      ] GC(0) Major Collection (Warmup) 40M(62%)->20M(31%) 0.080s',
  '[0.600s][info][gc      ] GC(1) Minor Collection (Allocation Rate)',
  '[0.600s][info][gc,phases] GC(1) y: Pause Mark Start 0.018ms',
  '[0.604s][info][gc,phases] GC(1) y: Concurrent Mark 3.500ms',
  '[0.605s][info][gc,phases] GC(1) y: Pause Mark End 0.010ms',
  '[0.610s][info][gc,phases] GC(1) y: Pause Relocate Start 0.009ms',
  '[0.620s][info][gc      ] GC(1) Minor Collection (Allocation Rate) 50M(78%)->25M(39%) 0.020s',
];

export function zgcExample(): string {
  const s = summarizeZ(EXAMPLE);
  return [
    s.pauses
      .map((p) => `GC(${p.gc}) ${p.generation} ${p.kind} ${p.ms} ms`)
      .join('; '),
    `${s.major} major, ${s.minor} minor; ${s.pauses.length} pauses, longest ${s.maxMs} ms, total ${s.totalMs} ms; concurrent ${s.concurrentMs} ms`,
  ].join('\n');
}

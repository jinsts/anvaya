// What an event-loop delay monitor records when the loop is sometimes busy.
//
// Assumptions, from Node.js's perf_hooks documentation: the monitor is a
// timer that fires every `resolution` ms, and each sample is the time since
// the previous one, so "every sample includes the resolution". Here the
// timer is set again from the moment it fires; if the loop is busy running a
// synchronous block when it is due, it fires when the block ends. Blocks are
// half-open intervals [at, at + ms). Percentiles are nearest-rank. Left out:
// the timer's own jitter, and the histogram's bucket rounding.

export interface Block {
  at: number;
  ms: number;
}

export interface Delays {
  /** Each sample in ms, resolution included. */
  samples: number[];
  p50: number;
  p99: number;
  max: number;
}

export function monitor(
  resolution: number,
  horizon: number,
  blocks: Block[],
): Delays {
  if (!(resolution > 0)) throw new RangeError('resolution must be positive');
  if (!(horizon >= 0)) throw new RangeError('horizon must not be negative');
  for (const b of blocks)
    if (!(b.at >= 0 && b.ms >= 0))
      throw new RangeError(
        'a block needs a start and length that are not negative',
      );
  const busyUntil = (t: number): number => {
    // Follow back-to-back blocks until the loop is free.
    let at = t;
    for (;;) {
      const b = blocks.find((x) => x.at <= at && at < x.at + x.ms);
      if (!b) return at;
      at = b.at + b.ms;
    }
  };
  const samples: number[] = [];
  let previous = 0;
  for (;;) {
    const due = previous + resolution;
    if (due > horizon) break;
    const fired = busyUntil(due);
    samples.push(Math.round((fired - previous) * 1e6) / 1e6);
    previous = fired;
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const rank = (p: number) =>
    sorted.length
      ? sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)]!
      : 0;
  return { samples, p50: rank(50), p99: rank(99), max: sorted.at(-1) ?? 0 };
}

/** The recording's inline phase: 30 ms of work every 100 ms for 2 s. */
export function inlineBlocks(seconds = 2, work = 30): Block[] {
  return Array.from({ length: seconds * 10 - 1 }, (_, i) => ({
    at: (i + 1) * 100,
    ms: work,
  }));
}

export function delayExample(): string {
  const show = (label: string, d: Delays) =>
    `${label}: p50 ${d.p50} ms, p99 ${d.p99} ms, max ${d.max} ms over ${d.samples.length} samples`;
  return [
    show('idle', monitor(10, 2000, [])),
    show('30 ms block every 100 ms', monitor(10, 2000, inlineBlocks())),
  ].join('\n');
}

// Completion-based I/O: an io_uring submission queue (SQ) and completion
// queue (CQ), against one blocking call per operation.
//
// Assumptions: the application submits operations in batches, one
// io_uring_enter call per batch. A batch may hold at most `entries`
// operations, the size of the SQ. Each operation completes `takes` ticks
// after its batch was submitted; completions are posted to the CQ in time
// order, and operations that finish in the same tick in the order they were
// submitted (io_uring itself promises no order). The CQ holds twice as many
// entries as the SQ, as this kernel's io_uring_setup reported. Blocking I/O
// runs one operation at a time, each its own system call. Ticks are
// illustrative units, not measured time.

export interface Operation {
  id: string;
  takes: number;
}
export interface Batch {
  at: number;
  ops: Operation[];
}

export interface RingResult {
  /** Operation ids in the order their completions were posted. */
  order: string[];
  /** io_uring_enter calls: one per batch. */
  syscalls: number;
  /** The most operations submitted and not yet complete at once. */
  peakInFlight: number;
  /** The tick the last operation completes. */
  finished: number;
}

export function cqEntries(entries: number): number {
  return 2 * entries;
}

export function ring(batches: Batch[], entries: number): RingResult {
  if (!Number.isInteger(entries) || entries < 1)
    throw new RangeError(`Entries ${entries} is not a positive whole number`);
  const seen = new Set<string>();
  const done: { id: string; at: number; seq: number }[] = [];
  let last = -Infinity;
  let seq = 0;
  for (const b of batches) {
    if (!Number.isInteger(b.at) || b.at < 0 || b.at < last)
      throw new RangeError(`Batch at ${b.at} is not a later tick`);
    last = b.at;
    if (b.ops.length > entries)
      throw new RangeError(
        `A batch of ${b.ops.length} does not fit a queue of ${entries}`,
      );
    for (const o of b.ops) {
      if (seen.has(o.id)) throw new RangeError(`Operation ${o.id} repeats`);
      if (!Number.isInteger(o.takes) || o.takes < 1)
        throw new RangeError(`${o.id} takes ${o.takes} ticks`);
      seen.add(o.id);
      done.push({ id: o.id, at: b.at + o.takes, seq: seq++ });
    }
  }
  done.sort((x, y) => x.at - y.at || x.seq - y.seq);
  // In flight at tick t: submitted at or before t, completing after t.
  const starts = batches.flatMap((b) => b.ops.map(() => b.at));
  const ends = done.map((d) => d.at);
  let peak = 0;
  for (const t of new Set(starts)) {
    const n =
      starts.filter((s) => s <= t).length - ends.filter((e) => e <= t).length;
    peak = Math.max(peak, n);
  }
  return {
    order: done.map((d) => d.id),
    syscalls: batches.filter((b) => b.ops.length).length,
    peakInFlight: peak,
    finished: done.length ? done.at(-1)!.at : 0,
  };
}

/** The same operations as blocking calls, one after another. */
export function blocking(ops: Operation[]): {
  syscalls: number;
  finished: number;
} {
  return {
    syscalls: ops.length,
    finished: ops.reduce((t, o) => t + o.takes, 0),
  };
}

/** Four reads of different lengths, as one batch or as blocking calls. */
export const EXAMPLE: Operation[] = [
  { id: 'log', takes: 5 },
  { id: 'cache', takes: 1 },
  { id: 'config', takes: 3 },
  { id: 'index', takes: 2 },
];

export function ringExample(): string {
  const r = ring([{ at: 0, ops: EXAMPLE }], 8);
  const b = blocking(EXAMPLE);
  return [
    `ring: ${r.syscalls} system call, completions ${r.order.join(', ')}, all done at tick ${r.finished}, ${r.peakInFlight} in flight at once`,
    `blocking: ${b.syscalls} system calls, done at tick ${b.finished}`,
    `queue of 8: completion queue of ${cqEntries(8)}`,
  ].join('\n');
}

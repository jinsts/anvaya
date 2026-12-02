// Wait-for graphs: finding a deadlock among threads and locks, and the lock
// order that prevents it.
//
// Assumptions: each lock has at most one holder (no reader-writer sharing),
// each thread waits for at most one lock, and a lock is released only by its
// holder. A thread waiting for a lock waits for the lock's holder, which is
// an edge thread → holder in the wait-for graph. A cycle of such edges is a
// deadlock: every thread in it waits for the next, and none can move. OSTEP
// chapter 32 names the four conditions a deadlock needs (mutual exclusion,
// hold-and-wait, no preemption, circular wait); this model checks the last.

export interface Snapshot {
  /** The locks each thread holds. */
  holds: Record<string, string[]>;
  /** The lock each thread is waiting for, if any. */
  waits: Record<string, string | null>;
}

export interface Edge {
  from: string;
  to: string;
  lock: string;
}

function owners(s: Snapshot): Map<string, string> {
  const owner = new Map<string, string>();
  for (const [thread, locks] of Object.entries(s.holds))
    for (const lock of locks) {
      const other = owner.get(lock);
      if (other !== undefined)
        throw new RangeError(`${lock} is held by both ${other} and ${thread}`);
      owner.set(lock, thread);
    }
  return owner;
}

/** The wait-for graph's edges, in thread name order. */
export function edges(s: Snapshot): Edge[] {
  const owner = owners(s);
  const out: Edge[] = [];
  for (const thread of Object.keys(s.waits).sort()) {
    const lock = s.waits[thread];
    if (lock === null || lock === undefined) continue;
    if (typeof lock !== 'string' || lock === '')
      throw new RangeError(`${thread} waits for an unnamed lock`);
    if (s.holds[thread]?.includes(lock))
      throw new RangeError(`${thread} waits for ${lock}, which it holds`);
    const holder = owner.get(lock);
    if (holder !== undefined) out.push({ from: thread, to: holder, lock });
  }
  return out;
}

/**
 * The deadlock cycle as threads, starting from the alphabetically first
 * thread in it, or null. With one wait per thread, each thread has at most
 * one outgoing edge, so following edges either ends or loops.
 */
export function findCycle(s: Snapshot): string[] | null {
  const next = new Map(edges(s).map((e) => [e.from, e.to]));
  let best: string[] | null = null;
  for (const start of [...next.keys()].sort()) {
    const path: string[] = [];
    let at: string | undefined = start;
    while (at !== undefined && !path.includes(at)) {
      path.push(at);
      at = next.get(at);
    }
    if (at === undefined) continue;
    const cycle = path.slice(path.indexOf(at));
    const first = [...cycle].sort()[0]!;
    const rotated = [
      ...cycle.slice(cycle.indexOf(first)),
      ...cycle.slice(0, cycle.indexOf(first)),
    ];
    if (!best || rotated.join() < best.join()) best = rotated;
  }
  return best;
}

/**
 * Whether every thread takes its locks in the given global order. A thread's
 * sequence lists the locks it takes, in the order it takes them.
 */
export function respectsOrder(
  order: string[],
  sequences: Record<string, string[]>,
): { thread: string; first: string; then: string }[] {
  const rank = new Map(order.map((l, i) => [l, i]));
  const bad: { thread: string; first: string; then: string }[] = [];
  for (const [thread, seq] of Object.entries(sequences))
    for (let i = 1; i < seq.length; i++) {
      const a = rank.get(seq[i - 1]!);
      const b = rank.get(seq[i]!);
      if (a === undefined || b === undefined)
        throw new RangeError(`A lock of ${thread} is not in the order`);
      if (b < a) bad.push({ thread, first: seq[i - 1]!, then: seq[i]! });
    }
  return bad;
}

/** The lesson's example: the two transfers of Transfer.java, deadlocked. */
export const TRANSFERS: Snapshot = {
  holds: { 'transfer-A-to-B': ['A'], 'transfer-B-to-A': ['B'] },
  waits: { 'transfer-A-to-B': 'B', 'transfer-B-to-A': 'A' },
};

/** Four workers, two of them in a cycle with a third that waits on it. */
export const EXAMPLE: Snapshot = {
  holds: { W1: ['cache'], W2: ['db'], W3: ['log'], W4: [] },
  waits: { W1: 'db', W2: 'cache', W3: 'cache', W4: 'log' },
};

export function deadlockExample(): string {
  const show = (s: Snapshot) =>
    edges(s)
      .map((e) => `${e.from} → ${e.to} (${e.lock})`)
      .join(', ');
  const cycle = findCycle(EXAMPLE);
  return [
    `transfers: ${show(TRANSFERS)}; cycle ${findCycle(TRANSFERS)!.join(' → ')}`,
    `workers: ${show(EXAMPLE)}; cycle ${cycle ? cycle.join(' → ') : 'none'}`,
    `order A before B: ${
      respectsOrder(['A', 'B'], {
        'transfer-A-to-B': ['A', 'B'],
        'transfer-B-to-A': ['B', 'A'],
      })
        .map((v) => `${v.thread} takes ${v.then} after ${v.first}`)
        .join('; ') || 'no violation'
    }`,
  ].join('\n');
}

// Happens-before in a Go execution, and the data races it leaves.
//
// Assumptions, from the Go memory model: within a goroutine each operation
// is sequenced before the next; a go statement is synchronized before the
// start of the goroutine it starts; the kth send on a channel is
// synchronized before the kth receive completes; the kth receive on a
// channel of capacity C is synchronized before the (k+C)th send completes;
// closing a channel is synchronized before a receive that returns because
// the channel is closed; and each Unlock of a mutex is synchronized before
// the next Lock returns. Happens before is the transitive closure of these.
// Two accesses to one variable from different goroutines, at least one a
// write, race if neither happens before the other. The trace lists one
// execution's operations in the order they happened. Left out: atomics,
// RWMutex, WaitGroup, Once and select.

export type Op =
  | { g: number; op: 'read' | 'write'; x: string }
  | { g: number; op: 'go'; child: number }
  | { g: number; op: 'send' | 'recv' | 'close'; ch: string }
  | { g: number; op: 'lock' | 'unlock'; m: string };

export interface Sync {
  from: number;
  to: number;
  why: string;
}

/** Synchronization edges between goroutines, and the full graph. */
export function syncs(
  trace: Op[],
  caps: Record<string, number> = {},
): { edges: number[][]; syncs: Sync[] } {
  const n = trace.length;
  const edges: number[][] = Array.from({ length: n }, () => []);
  const list: Sync[] = [];
  const link = (from: number, to: number, why: string) => {
    edges[from]!.push(to);
    list.push({ from, to, why });
  };
  const last = new Map<number, number>();
  const started = new Set<number>([0]);
  const pending = new Map<number, number>(); // child goroutine -> its go statement
  const sends = new Map<string, number[]>();
  const recvs = new Map<string, number[]>();
  const closed = new Map<string, number>();
  const held = new Map<string, number | null>(); // mutex -> last unlock, while free
  const locked = new Set<string>();
  trace.forEach((e, i) => {
    if (!(Number.isInteger(e.g) && e.g >= 0))
      throw new RangeError(`operation ${i} names no goroutine`);
    if (!started.has(e.g)) {
      const from = pending.get(e.g);
      if (from === undefined)
        throw new RangeError(
          `goroutine ${e.g} runs before a go statement starts it`,
        );
      link(from, i, 'go statement before the goroutine starts');
      pending.delete(e.g);
      started.add(e.g);
    }
    const prev = last.get(e.g);
    if (prev !== undefined) edges[prev]!.push(i);
    last.set(e.g, i);
    switch (e.op) {
      case 'read':
      case 'write':
        break;
      case 'go':
        if (started.has(e.child) || pending.has(e.child))
          throw new RangeError(`goroutine ${e.child} is started twice`);
        pending.set(e.child, i);
        break;
      case 'send': {
        if (closed.has(e.ch))
          throw new RangeError(`send on closed channel ${e.ch}`);
        const s = sends.get(e.ch) ?? [];
        s.push(i);
        sends.set(e.ch, s);
        break;
      }
      case 'recv': {
        const r = recvs.get(e.ch) ?? [];
        r.push(i);
        recvs.set(e.ch, r);
        break;
      }
      case 'close':
        if (closed.has(e.ch))
          throw new RangeError(`close of closed channel ${e.ch}`);
        closed.set(e.ch, i);
        break;
      case 'lock':
        if (locked.has(e.m)) throw new RangeError(`lock of held mutex ${e.m}`);
        locked.add(e.m);
        if (held.get(e.m) != null)
          link(held.get(e.m)!, i, `unlock of ${e.m} before the next lock`);
        break;
      case 'unlock':
        if (!locked.has(e.m))
          throw new RangeError(`unlock of free mutex ${e.m}`);
        locked.delete(e.m);
        held.set(e.m, i);
        break;
      default:
        throw new RangeError(`operation ${i} is of an unknown kind`);
    }
  });
  for (const [ch, r] of recvs) {
    const s = sends.get(ch) ?? [];
    const cap = caps[ch] ?? 0;
    if (!(Number.isInteger(cap) && cap >= 0))
      throw new RangeError(`channel ${ch} has no valid capacity`);
    r.forEach((recv, k) => {
      if (k < s.length)
        link(s[k]!, recv, `send ${k + 1} on ${ch} before receive ${k + 1}`);
      else if (closed.has(ch) && closed.get(ch)! < recv)
        link(closed.get(ch)!, recv, `close of ${ch} before a receive it ends`);
      else
        throw new RangeError(
          `receive ${k + 1} on ${ch} has no send and no close`,
        );
      if (k + cap < s.length)
        link(
          recv,
          s[k + cap]!,
          `receive ${k + 1} on ${ch} before send ${k + cap + 1} completes`,
        );
    });
  }
  return { edges, syncs: list };
}

/** Races as pairs of trace indices, earlier first, sorted. */
export function races(
  trace: Op[],
  caps: Record<string, number> = {},
): [number, number][] {
  const n = trace.length;
  const { edges } = syncs(trace, caps);
  // Reachability from each operation.
  const reach = edges.map((_, from) => {
    const seen = new Set<number>();
    const stack = [from];
    while (stack.length) {
      const at = stack.pop()!;
      for (const to of edges[at]!)
        if (!seen.has(to)) {
          seen.add(to);
          stack.push(to);
        }
    }
    return seen;
  });
  const found: [number, number][] = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const a = trace[i]!;
      const b = trace[j]!;
      if (!('x' in a) || !('x' in b) || a.x !== b.x || a.g === b.g) continue;
      if (a.op === 'read' && b.op === 'read') continue;
      if (!reach[i]!.has(j) && !reach[j]!.has(i)) found.push([i, j]);
    }
  return found;
}

// The memory model's hello-world program, in three versions: main starts f
// and waits on channel c; f writes a; main then reads a.
const sendFirst: Op[] = [
  { g: 0, op: 'go', child: 1 },
  { g: 1, op: 'write', x: 'a' },
  { g: 1, op: 'send', ch: 'c' },
  { g: 0, op: 'recv', ch: 'c' },
  { g: 0, op: 'read', x: 'a' },
];
const recvFirst: Op[] = [
  { g: 0, op: 'go', child: 1 },
  { g: 1, op: 'write', x: 'a' },
  { g: 0, op: 'send', ch: 'c' },
  { g: 1, op: 'recv', ch: 'c' },
  { g: 0, op: 'read', x: 'a' },
];
export const EXAMPLES = { sendFirst, recvFirst };

export function racesExample(): string {
  const show = (label: string, trace: Op[], cap: number) => {
    const r = races(trace, { c: cap });
    return `${label}: ${r.length ? r.map(([i, j]) => `race ${i}-${j}`).join(', ') : 'no race'}`;
  };
  return [
    show('f sends, main receives, capacity 10', sendFirst, 10),
    show('main sends, f receives, unbuffered', recvFirst, 0),
    show('main sends, f receives, capacity 1', recvFirst, 1),
  ].join('\n');
}

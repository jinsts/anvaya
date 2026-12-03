// Tricolor marking that runs while the program keeps writing pointers.
//
// Assumptions, from the V8 blog's "Concurrent marking in V8": every object
// starts white; the roots' objects are discovered (grey) and put on a
// worklist; the collector pops a grey object, discovers its white children
// and turns it black; marking ends when nothing is grey, and white objects
// are reclaimed. A Dijkstra-style write barrier, when the program stores a
// pointer to a white object into a black one, shades that object grey, which
// keeps "no black object points to a white object". Here the worklist is
// first in, first out; one step scans one object; the program's writes
// happen between steps; the roots do not change. Left out: allocation during
// marking, several marking threads, and sweeping or compaction.

export type Heap = Record<string, (string | null)[]>;
export type Color = 'white' | 'grey' | 'black';

export interface Write {
  /** Number of objects scanned before the write happens. */
  after: number;
  object: string;
  slot: number;
  value: string | null;
}

export interface Step {
  /** Objects scanned so far. */
  scanned: number;
  event: string;
  colors: Record<string, Color>;
  worklist: string[];
}

export interface Outcome {
  steps: Step[];
  /** Black at the end: kept. */
  survivors: string[];
  /** Reachable from the roots at the end but white: freed while in use. */
  lost: string[];
}

function check(heap: Heap, id: string | null, what: string) {
  if (id !== null && !(id in heap))
    throw new RangeError(`${what}: no object ${id}`);
}

export function mark(
  heapIn: Heap,
  roots: string[],
  writes: Write[],
  barrier: boolean,
): Outcome {
  const heap: Heap = Object.fromEntries(
    Object.entries(heapIn).map(([k, v]) => [k, [...v]]),
  );
  for (const [id, slots] of Object.entries(heap))
    for (const ref of slots) check(heap, ref, `slot of ${id}`);
  for (const r of roots) check(heap, r, 'root');
  for (const w of writes) {
    if (!(Number.isInteger(w.after) && w.after >= 0))
      throw new RangeError('after must be a whole number, not negative');
    check(heap, w.object, 'write');
    check(heap, w.value, 'write value');
    if (!(
      Number.isInteger(w.slot) &&
      w.slot >= 0 &&
      w.slot < heap[w.object]!.length
    ))
      throw new RangeError(`write: ${w.object} has no slot ${w.slot}`);
  }
  const ids = Object.keys(heap).sort();
  const colors = Object.fromEntries(ids.map((id) => [id, 'white'])) as Record<
    string,
    Color
  >;
  const worklist: string[] = [];
  const steps: Step[] = [];
  const snap = (scanned: number, event: string) =>
    steps.push({
      scanned,
      event,
      colors: { ...colors },
      worklist: [...worklist],
    });
  const shade = (id: string) => {
    if (colors[id] === 'white') {
      colors[id] = 'grey';
      worklist.push(id);
    }
  };
  for (const r of roots) shade(r);
  snap(0, `roots ${roots.join(', ') || 'none'} are grey`);
  const pending = [...writes].sort((a, b) => a.after - b.after);
  let scanned = 0;
  const applyWrites = () => {
    while (pending.length && pending[0]!.after <= scanned) {
      const w = pending.shift()!;
      heap[w.object]![w.slot] = w.value;
      let event = `program writes ${w.object}[${w.slot}] = ${w.value ?? 'null'}`;
      if (
        barrier &&
        w.value !== null &&
        colors[w.object] === 'black' &&
        colors[w.value] === 'white'
      ) {
        shade(w.value);
        event += `; barrier shades ${w.value} grey`;
      }
      snap(scanned, event);
    }
  };
  applyWrites();
  while (worklist.length) {
    const id = worklist.shift()!;
    const found = heap[id]!.filter((ref): ref is string => ref !== null).filter(
      (ref) => colors[ref] === 'white',
    );
    for (const ref of found) shade(ref);
    colors[id] = 'black';
    scanned++;
    snap(
      scanned,
      `scan ${id}${found.length ? `: finds ${found.join(', ')}` : ''}`,
    );
    applyWrites();
  }
  // Writes planned after marking has ended still happen before the sweep.
  for (const w of pending) heap[w.object]![w.slot] = w.value;
  const reachable = new Set<string>();
  const visit = (id: string) => {
    if (reachable.has(id)) return;
    reachable.add(id);
    for (const ref of heap[id]!) if (ref !== null) visit(ref);
  };
  roots.forEach(visit);
  return {
    steps,
    survivors: ids.filter((id) => colors[id] === 'black'),
    lost: ids.filter((id) => colors[id] === 'white' && reachable.has(id)),
  };
}

/** A is a root and points to B, B to C; D is garbage. After A is scanned the
 * program moves the pointer to C from B into A. */
export const EXAMPLE = {
  heap: { A: ['B', null], B: ['C'], C: [], D: ['C'] } as Heap,
  roots: ['A'],
  writes: [
    { after: 1, object: 'A', slot: 1, value: 'C' },
    { after: 1, object: 'B', slot: 0, value: null },
  ] as Write[],
};

/** The stepper's events, in words, for the run with or without a barrier. */
export function exampleSteps(barrier: boolean): Step[] {
  return mark(EXAMPLE.heap, EXAMPLE.roots, EXAMPLE.writes, barrier).steps;
}

export function markExample(): string {
  const run = (barrier: boolean) => {
    const out = mark(EXAMPLE.heap, EXAMPLE.roots, EXAMPLE.writes, barrier);
    return `${barrier ? 'with' : 'without'} barrier: kept ${out.survivors.join(' ')}; lost ${out.lost.join(' ') || 'none'}`;
  };
  return [run(false), run(true)].join('\n');
}

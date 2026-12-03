// Go's heap target, from GOGC and the memory limit.
//
// Assumptions, from the Go GC guide: the target heap after a cycle is
// live + (live + roots) × GOGC / 100, where roots are goroutine stacks and
// global pointers; GOGC=off removes that target. A memory limit (GOMEMLIMIT)
// caps the total memory the runtime uses, so the heap may grow only to the
// limit minus the runtime's other memory. The lower of the two applies. In a
// steady state with a constant live heap, each cycle lets the program
// allocate the headroom, target minus live, before the next cycle starts.
// Left out: the guide's soft limit (the GC's CPU cap of about 50%, which lets
// memory pass the limit), the minimum heap, and pacing details.

export interface Heap {
  /** Live heap after the last cycle, MB. */
  live: number;
  /** Goroutine stacks plus global pointers, MB. */
  roots: number;
}

export interface Settings {
  /** GOGC as a percentage, or 'off'. */
  gogc: number | 'off';
  /** GOMEMLIMIT in MB, if set. */
  limit?: number;
  /** Memory the runtime uses besides the heap, MB; counts against the limit. */
  other?: number;
}

export interface Target {
  /** The heap size at which the next cycle should have finished, MB. */
  target: number;
  /** Which setting set it. */
  boundBy: 'gogc' | 'limit' | 'none';
  /** How much the program may allocate between cycles, MB. */
  headroom: number;
  /** Cycles to allocate `allocated` MB, or null if the limit leaves no headroom. */
  cycles: number | null;
}

export function heapTarget(
  heap: Heap,
  settings: Settings,
  allocated = 0,
): Target {
  const { live, roots } = heap;
  const { gogc, limit, other = 0 } = settings;
  for (const [name, v] of [
    ['live', live],
    ['roots', roots],
    ['other', other],
    ['allocated', allocated],
  ] as const)
    if (!(Number.isFinite(v) && v >= 0))
      throw new RangeError(`${name} must be a number of at least 0`);
  if (gogc !== 'off' && !(Number.isFinite(gogc) && gogc >= 0))
    throw new RangeError("GOGC must be a number of at least 0 or 'off'");
  if (limit !== undefined && !(Number.isFinite(limit) && limit > 0))
    throw new RangeError('the memory limit must be a number above 0');
  const byGogc =
    gogc === 'off' ? Infinity : live + ((live + roots) * gogc) / 100;
  const byLimit = limit === undefined ? Infinity : limit - other;
  const target = Math.min(byGogc, byLimit);
  const boundBy =
    target === Infinity ? 'none' : byLimit < byGogc ? 'limit' : 'gogc';
  const headroom = Math.max(0, target - live);
  let cycles: number | null;
  if (headroom === Infinity) cycles = 0;
  else if (headroom === 0) cycles = allocated === 0 ? 0 : null;
  else cycles = Math.floor(allocated / headroom);
  return { target, boundBy, headroom, cycles };
}

export function targetExample(): string {
  const heap = { live: 8, roots: 2 };
  const show = (label: string, s: Settings) => {
    const t = heapTarget(heap, s, 1000);
    return `${label}: target ${t.target} MB (${t.boundBy}), ${t.cycles} cycles per 1000 MB`;
  };
  return [
    show('GOGC=100', { gogc: 100 }),
    show('GOGC=50', { gogc: 50 }),
    show('GOGC=200', { gogc: 200 }),
    show('GOGC=200, GOMEMLIMIT=20 MB', { gogc: 200, limit: 20, other: 4 }),
  ].join('\n');
}

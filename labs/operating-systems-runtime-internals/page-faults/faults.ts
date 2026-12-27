// Demand paging and copy-on-write as Linux handles private memory.
//
// Assumptions: 4 KiB pages of one anonymous private mapping, numbered from 0,
// that every process has mapped, and the pages of one file. A process starts
// with no page present. Reading an absent anonymous page maps the shared zero
// page read-only; writing an absent page, or a page mapped read-only, takes a
// fault. A write fault allocates a frame for a zero-page or absent page,
// copies the frame when another process still maps it, and otherwise reuses
// the frame and makes it writable. fork gives the child the parent's
// anonymous pages, shares every frame and write-protects it in both, and
// does not copy file pages, which the child faults in again. Reading a file
// page that is not in the page cache is a major fault (it needs I/O); one
// that is cached is a minor fault. Before either, fault-around maps every
// cached page of the faulting page's window that the process does not map
// yet: an aligned run of FAULT_AROUND pages (the kernel's default 64 KiB),
// with the file mapped from a window boundary. So a process that reads
// cached pages faults once per window, not once per page. The model leaves
// out readahead, huge pages and large folios, swap, reclaim and memory
// limits.

export type Event =
  | { op: 'read' | 'write' | 'read-file'; process: string; page: number }
  | { op: 'fork'; parent: string; child: string }
  | { op: 'exit'; process: string };

export interface Counts {
  minor: number;
  major: number;
}

export interface Outcome {
  /** Faults by process, in the order the processes were created. */
  faults: Record<string, Counts>;
  /** Anonymous frames, not the zero page, mapped by two or more processes. */
  shared: number;
}

export type Kind =
  | 'none'
  | 'zero page'
  | 'new frame'
  | 'copy'
  | 'reuse'
  | 'page cache'
  | 'read from disk';

/** A process's anonymous pages after an event: frame 0 is the zero page. */
export type Snapshot = Record<
  string,
  { page: number; frame: number; writable: boolean }[]
>;

export interface Trace {
  event: Event;
  /** What the event did: the fault it took, or 'none'. */
  kind: Kind;
  shared: number;
  /** Every running process's anonymous pages, by page number. */
  mappings: Snapshot;
}

const ZERO = 0;
/** Pages fault-around maps on one file fault: Linux's 64 KiB of 4 KiB pages. */
export const FAULT_AROUND = 16;
interface Mapping {
  frame: number;
  writable: boolean;
}
interface Process {
  anon: Map<number, Mapping>;
  file: Set<number>;
  counts: Counts;
}

function checkPage(page: number) {
  if (!Number.isInteger(page) || page < 0)
    throw new RangeError(`Page ${page} is not a page number`);
}

export function trace(events: Event[], first = 'P1'): Trace[] {
  const processes = new Map<string, Process>();
  const all = new Map<string, Counts>();
  const refs = new Map<number, number>();
  const cache = new Set<number>();
  let nextFrame = 1;
  const add = (name: string) => {
    const counts = { minor: 0, major: 0 };
    processes.set(name, { anon: new Map(), file: new Set(), counts });
    all.set(name, counts);
  };
  const live = (name: string) => {
    const p = processes.get(name);
    if (!p) throw new RangeError(`No running process ${name}`);
    return p;
  };
  const release = (frame: number) => {
    if (frame === ZERO) return;
    const n = refs.get(frame)! - 1;
    if (n === 0) refs.delete(frame);
    else refs.set(frame, n);
  };
  const allocate = () => {
    refs.set(nextFrame, 1);
    return nextFrame++;
  };
  const sharedCount = () => [...refs.values()].filter((n) => n > 1).length;
  const snapshot = (): Snapshot =>
    Object.fromEntries(
      [...processes].map(([name, p]) => [
        name,
        [...p.anon]
          .sort(([a], [b]) => a - b)
          .map(([page, m]) => ({ page, frame: m.frame, writable: m.writable })),
      ]),
    );

  add(first);
  const out: Trace[] = [];
  for (const event of events) {
    let kind: Kind = 'none';
    switch (event.op) {
      case 'read': {
        checkPage(event.page);
        const p = live(event.process);
        if (!p.anon.has(event.page)) {
          p.anon.set(event.page, { frame: ZERO, writable: false });
          p.counts.minor++;
          kind = 'zero page';
        }
        break;
      }
      case 'write': {
        checkPage(event.page);
        const p = live(event.process);
        const m = p.anon.get(event.page);
        if (m?.writable) break;
        p.counts.minor++;
        if (!m || m.frame === ZERO) {
          p.anon.set(event.page, { frame: allocate(), writable: true });
          kind = 'new frame';
        } else if (refs.get(m.frame)! > 1) {
          release(m.frame);
          p.anon.set(event.page, { frame: allocate(), writable: true });
          kind = 'copy';
        } else {
          m.writable = true;
          kind = 'reuse';
        }
        break;
      }
      case 'read-file': {
        checkPage(event.page);
        const p = live(event.process);
        if (p.file.has(event.page)) break;
        // Fault-around: map the window's cached pages, this one included.
        const start = event.page - (event.page % FAULT_AROUND);
        for (let page = start; page < start + FAULT_AROUND; page++)
          if (cache.has(page)) p.file.add(page);
        if (p.file.has(event.page)) {
          p.counts.minor++;
          kind = 'page cache';
        } else {
          p.file.add(event.page);
          cache.add(event.page);
          p.counts.major++;
          kind = 'read from disk';
        }
        break;
      }
      case 'fork': {
        const parent = live(event.parent);
        if (all.has(event.child))
          throw new RangeError(`Process ${event.child} already exists`);
        add(event.child);
        const child = processes.get(event.child)!;
        for (const [page, m] of parent.anon) {
          m.writable = false;
          child.anon.set(page, { frame: m.frame, writable: false });
          if (m.frame !== ZERO) refs.set(m.frame, refs.get(m.frame)! + 1);
        }
        break;
      }
      case 'exit': {
        const p = live(event.process);
        for (const m of p.anon.values()) release(m.frame);
        processes.delete(event.process);
        break;
      }
      default:
        throw new TypeError(
          `Unknown event ${(event as { op: unknown }).op as string}`,
        );
    }
    out.push({ event, kind, shared: sharedCount(), mappings: snapshot() });
  }
  return out;
}

export function simulate(events: Event[]): Outcome {
  const steps = trace(events);
  // Recompute the counts from the trace, in creation order.
  const faults: Record<string, Counts> = { P1: { minor: 0, major: 0 } };
  for (const { event, kind } of steps) {
    if (event.op === 'fork') faults[event.child] = { minor: 0, major: 0 };
    if (kind === 'none') continue;
    const who = (event as { process: string }).process;
    if (kind === 'read from disk') faults[who]!.major++;
    else faults[who]!.minor++;
  }
  return { faults, shared: steps.at(-1)?.shared ?? 0 };
}

/** One event per page for pages 0 to n − 1. */
export const each = (n: number, make: (page: number) => Event): Event[] =>
  Array.from({ length: n }, (_, page) => make(page));

/** The steps faults.c takes, as model events over `n` pages. */
export function recordedSteps(n: number) {
  const r = (process: string, page: number): Event => ({
    op: 'read',
    process,
    page,
  });
  const w = (process: string, page: number): Event => ({
    op: 'write',
    process,
    page,
  });
  return [
    { step: 'write-new', events: each(n, (p) => w('P1', p)) },
    { step: 'write-again', events: each(n, (p) => w('P1', p)) },
    {
      step: 'child-read',
      events: [
        { op: 'fork', parent: 'P1', child: 'P2' } as Event,
        ...each(n, (p) => r('P2', p)),
      ],
    },
    { step: 'child-write', events: each(n, (p) => w('P2', p)) },
    {
      step: 'parent-write',
      events: [
        { op: 'exit', process: 'P2' } as Event,
        ...each(n, (p) => w('P1', p)),
      ],
    },
  ];
}

/**
 * Faults per step of faults.c, by the model. The zero-page steps use a
 * second, separate run, as faults.c uses a separate mapping for them.
 */
export function modelSteps(n: number): Record<string, Counts> {
  const result: Record<string, Counts> = {};
  const count = (events: Event[], before: Event[]) => {
    const t = trace([...before, ...events]).slice(before.length);
    return {
      minor: t.filter((s) => s.kind !== 'none' && s.kind !== 'read from disk')
        .length,
      major: t.filter((s) => s.kind === 'read from disk').length,
    };
  };
  const reads = each(n, (page): Event => ({ op: 'read', process: 'P1', page }));
  const writes = each(n, (page): Event => ({
    op: 'write',
    process: 'P1',
    page,
  }));
  result['read-new'] = count(reads, []);
  result['write-after-read'] = count(writes, reads);
  let before: Event[] = [];
  for (const { step, events } of recordedSteps(n)) {
    result[step] = count(events, before);
    before = [...before, ...events];
  }
  const fileReads = (process: string) =>
    each(n, (page): Event => ({ op: 'read-file', process, page }));
  result['file-uncached'] = count(fileReads('P1'), []);
  result['child-file'] = count(
    [{ op: 'fork', parent: 'P1', child: 'P2' }, ...fileReads('P2')],
    fileReads('P1'),
  );
  return result;
}

/** The lesson's worked example: two pages, a fork and writes by both. */
export const EXAMPLE: Event[] = [
  { op: 'write', process: 'P1', page: 0 },
  { op: 'write', process: 'P1', page: 1 },
  { op: 'read', process: 'P1', page: 2 },
  { op: 'fork', parent: 'P1', child: 'P2' },
  { op: 'read', process: 'P2', page: 0 },
  { op: 'write', process: 'P2', page: 0 },
  { op: 'write', process: 'P1', page: 0 },
  { op: 'write', process: 'P1', page: 2 },
  { op: 'read-file', process: 'P1', page: 0 },
  { op: 'read-file', process: 'P2', page: 0 },
];

export function describeEvent(e: Event): string {
  if (e.op === 'fork') return `${e.parent} forks ${e.child}`;
  if (e.op === 'exit') return `${e.process} exits`;
  const verb = { read: 'reads', write: 'writes', 'read-file': 'reads file' }[
    e.op
  ];
  return `${e.process} ${verb} page ${e.page}`;
}

/** The lesson's expected output. */
export function faultsExample(): string {
  const lines = trace(EXAMPLE).map(
    (t) =>
      `${describeEvent(t.event)}: ${t.kind === 'none' ? 'no fault' : t.kind}, ${t.shared} shared`,
  );
  const { faults } = simulate(EXAMPLE);
  lines.push(
    Object.entries(faults)
      .map(([name, c]) => `${name} ${c.minor} minor, ${c.major} major`)
      .join('; '),
  );
  return lines.join('\n');
}

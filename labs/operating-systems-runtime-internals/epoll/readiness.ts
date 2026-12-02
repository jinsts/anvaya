// A readiness loop over epoll, level- or edge-triggered.
//
// Assumptions, as epoll(7) describes: in each tick, data may arrive on some
// descriptors, then the loop calls epoll_wait and runs the handler of each
// descriptor it reports, in name order. Level-triggered, a descriptor is
// reported whenever unread data remains. Edge-triggered, it is reported only
// once after each arrival of new data, however much is left unread. A
// handler reads at most `chunk` bytes per report, or drains everything when
// `chunk` is Infinity, as an edge-triggered handler should (read until
// EAGAIN). The model counts bytes, not time.

export type Mode = 'level' | 'edge';

/** Bytes arriving on each descriptor in one tick of the loop. */
export type Tick = Record<string, number>;

export interface Report {
  fd: string;
  read: number;
}

export interface Outcome {
  /** What each tick's epoll_wait reported and how much each handler read. */
  ticks: Report[][];
  /** Bytes still unread on each descriptor at the end, in name order. */
  left: Record<string, number>;
}

export function loop(ticks: Tick[], mode: Mode, chunk: number): Outcome {
  if (mode !== 'level' && mode !== 'edge')
    throw new TypeError(`Unknown mode ${String(mode)}`);
  if (!(chunk > 0) || (!Number.isInteger(chunk) && chunk !== Infinity))
    throw new RangeError(`Chunk ${chunk} is not a positive whole number`);
  const pending = new Map<string, number>();
  const edge = new Set<string>();
  const out: Report[][] = [];
  for (const tick of ticks) {
    for (const [fd, bytes] of Object.entries(tick)) {
      if (!Number.isInteger(bytes) || bytes < 0)
        throw new RangeError(`${bytes} bytes on ${fd} is not a byte count`);
      pending.set(fd, (pending.get(fd) ?? 0) + bytes);
      if (bytes > 0) edge.add(fd);
    }
    const ready = [...pending.keys()]
      .sort()
      .filter((fd) => (mode === 'level' ? pending.get(fd)! > 0 : edge.has(fd)));
    edge.clear();
    out.push(
      ready.map((fd) => {
        const read = Math.min(chunk, pending.get(fd)!);
        pending.set(fd, pending.get(fd)! - read);
        return { fd, read };
      }),
    );
  }
  return {
    ticks: out,
    left: Object.fromEntries([...pending].sort(([a], [b]) => (a < b ? -1 : 1))),
  };
}

/** ready.c: 10 KiB at once, then nothing, read 1 KiB per report. */
export function recordedRun(mode: Mode, chunk: number) {
  const ticks: Tick[] = [{ pipe: 10 * 1024 }];
  for (let i = 0; i < 20; i++) ticks.push({});
  const out = loop(ticks, mode, chunk);
  const reports = out.ticks.flat();
  return {
    reports: reports.length,
    read: reports.reduce((n, r) => n + r.read, 0),
    left: out.left.pipe!,
  };
}

/** Two clients: a burst on one, and a slow trickle on the other. */
export const EXAMPLE: Tick[] = [{ a: 3000, b: 500 }, {}, { b: 500 }, {}];

export function readinessExample(): string {
  const show = (mode: Mode) => {
    const o = loop(EXAMPLE, mode, 1000);
    return `${mode}: ${o.ticks
      .map(
        (t, i) =>
          `t${i + 1} ${t.map((r) => `${r.fd}:${r.read}`).join(' ') || '-'}`,
      )
      .join(', ')}; left a=${o.left.a} b=${o.left.b}`;
  };
  return [show('level'), show('edge')].join('\n');
}

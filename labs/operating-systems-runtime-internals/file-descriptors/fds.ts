// Descriptor tables and open-file descriptions.
//
// Assumptions, as open(2), dup(2) and fork(2) describe Linux: each process
// has a table from small integers (descriptors) to open-file descriptions;
// a description holds the file offset and status flags. open creates a new
// description and takes the lowest free descriptor; dup points the lowest
// free descriptor at the same description; fork gives the child a copy of
// the table pointing at the same descriptions; exec closes descriptors
// marked close-on-exec; a description lives until no descriptor refers to
// it. Descriptors 0, 1 and 2 are taken at the start. Reads always return the
// bytes asked for, and the file's size is ignored.

export type Op =
  | { op: 'open'; process: string; path: string; cloexec?: boolean }
  | { op: 'dup'; process: string; fd: number }
  | { op: 'close'; process: string; fd: number }
  | { op: 'read'; process: string; fd: number; bytes: number }
  | { op: 'fork'; parent: string; child: string }
  | { op: 'exec'; process: string };

export interface Slot {
  fd: number;
  /** The description's number, in the order descriptions were created. */
  description: number;
  path: string;
  offset: number;
  cloexec: boolean;
}

export interface Result {
  /** Each process's descriptors from 3 up, in descriptor order. */
  tables: Record<string, Slot[]>;
  /** The descriptor each open or dup returned, or the error, in order. */
  returned: (number | 'EMFILE')[];
}

interface Description {
  id: number;
  path: string;
  offset: number;
}
interface Entry {
  description: Description;
  cloexec: boolean;
}

export const FIRST_FREE = 3;

export function run(ops: Op[], limit = 1024): Result {
  if (!Number.isInteger(limit) || limit < FIRST_FREE)
    throw new RangeError(`Limit ${limit} leaves no descriptor to open`);
  const tables = new Map<string, Map<number, Entry>>([['P1', new Map()]]);
  const returned: (number | 'EMFILE')[] = [];
  let next = 1;
  const table = (p: string) => {
    const t = tables.get(p);
    if (!t) throw new RangeError(`No process ${p}`);
    return t;
  };
  const entry = (p: string, fd: number) => {
    const e = table(p).get(fd);
    if (!e) throw new RangeError(`${p} has no descriptor ${fd} (EBADF)`);
    return e;
  };
  const lowest = (t: Map<number, Entry>) => {
    for (let fd = FIRST_FREE; fd < limit; fd++) if (!t.has(fd)) return fd;
    return null;
  };
  for (const o of ops) {
    switch (o.op) {
      case 'open': {
        const t = table(o.process);
        const fd = lowest(t);
        if (fd === null) {
          returned.push('EMFILE');
          break;
        }
        t.set(fd, {
          description: { id: next++, path: o.path, offset: 0 },
          cloexec: o.cloexec ?? false,
        });
        returned.push(fd);
        break;
      }
      case 'dup': {
        const e = entry(o.process, o.fd);
        const t = table(o.process);
        const fd = lowest(t);
        if (fd === null) {
          returned.push('EMFILE');
          break;
        }
        // dup's new descriptor never has close-on-exec set (dup(2)).
        t.set(fd, { description: e.description, cloexec: false });
        returned.push(fd);
        break;
      }
      case 'close':
        entry(o.process, o.fd);
        table(o.process).delete(o.fd);
        break;
      case 'read': {
        if (!Number.isInteger(o.bytes) || o.bytes < 0)
          throw new RangeError(`Cannot read ${o.bytes} bytes`);
        entry(o.process, o.fd).description.offset += o.bytes;
        break;
      }
      case 'fork': {
        const parent = table(o.parent);
        if (tables.has(o.child))
          throw new RangeError(`Process ${o.child} already exists`);
        tables.set(
          o.child,
          new Map([...parent].map(([fd, e]) => [fd, { ...e }])),
        );
        break;
      }
      case 'exec': {
        const t = table(o.process);
        for (const [fd, e] of [...t]) if (e.cloexec) t.delete(fd);
        break;
      }
      default:
        throw new TypeError(`Unknown op ${String((o as { op: unknown }).op)}`);
    }
  }
  return {
    tables: Object.fromEntries(
      [...tables].map(([p, t]) => [
        p,
        [...t]
          .sort(([a], [b]) => a - b)
          .map(([fd, e]) => ({
            fd,
            description: e.description.id,
            path: e.description.path,
            offset: e.description.offset,
            cloexec: e.cloexec,
          })),
      ]),
    ),
    returned,
  };
}

/** The steps fds.c takes, as model operations. */
export const RECORDED: Op[] = [
  { op: 'open', process: 'P1', path: 'data.txt' },
  { op: 'dup', process: 'P1', fd: 3 },
  { op: 'open', process: 'P1', path: 'data.txt', cloexec: true },
  { op: 'read', process: 'P1', fd: 3, bytes: 5 },
  { op: 'fork', parent: 'P1', child: 'P2' },
  { op: 'read', process: 'P2', fd: 4, bytes: 3 },
  { op: 'close', process: 'P1', fd: 3 },
  { op: 'open', process: 'P1', path: 'data.txt' },
  { op: 'fork', parent: 'P1', child: 'P3' },
  { op: 'exec', process: 'P3' },
];

export function describe(r: Result, process: string): string {
  return (
    r.tables[process]!.map(
      (s) =>
        `${s.fd}→#${s.description} ${s.path}@${s.offset}${s.cloexec ? ' cloexec' : ''}`,
    ).join(', ') || 'none'
  );
}

export function fdsExample(): string {
  const r = run(RECORDED);
  // fds.c lowers its limit to 16 after the recorded steps, then opens
  // until open fails.
  const limited = run(
    [
      ...RECORDED,
      ...Array.from({ length: 16 }, (): Op => ({
        op: 'open',
        process: 'P1',
        path: 'data.txt',
      })),
    ],
    16,
  ).returned.slice(r.returned.length);
  const opened = limited.filter((x): x is number => x !== 'EMFILE');
  return [
    `returned: ${r.returned.join(', ')}`,
    `P1: ${describe(r, 'P1')}`,
    `P3 after exec: ${describe(r, 'P3')}`,
    `limit 16: ${opened.length} more opens, then ${limited.at(-1)} (highest descriptor ${Math.max(...opened)})`,
  ].join('\n');
}

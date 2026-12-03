// What a crash leaves on disk: the page cache against what fsync made
// durable.
//
// Assumptions: a directory maps names to files, and each file has contents.
// Every change goes to memory first, the page cache and the in-memory
// directory. fsync(name) makes that file's contents durable, but not the
// directory entry that names it; fsyncDir() makes the directory's entries
// durable (fsync(2): "an explicit fsync() on a file descriptor for the
// directory is also needed"). rename replaces the target atomically. A crash
// keeps only what was made durable: the model reports the state the program
// can count on, assuming the kernel wrote nothing back on its own, which it
// may do at any time. A file named in the durable directory whose contents
// were never made durable comes back empty, and writes are whole: the model
// does not show a torn write.

export type Op =
  | { op: 'create'; name: string }
  | { op: 'write'; name: string; data: string }
  | { op: 'fsync'; name: string }
  | { op: 'rename'; from: string; to: string }
  | { op: 'fsyncDir' };

export interface DiskState {
  directory: Record<string, number>;
  contents: Record<number, string>;
}

export function initialDisk(files: Record<string, string>): DiskState {
  const directory: Record<string, number> = {};
  const contents: Record<number, string> = {};
  Object.entries(files).forEach(([name, data], i) => {
    directory[name] = i + 1;
    contents[i + 1] = data;
  });
  return { directory, contents };
}

/**
 * Applies the first `crashAfter` operations to a disk that starts as
 * `files`, all durable, then crashes, and returns the files the program can
 * count on finding, by name in name order.
 */
export function afterCrash(
  files: Record<string, string>,
  ops: Op[],
  crashAfter: number,
): Record<string, string> {
  if (
    !Number.isInteger(crashAfter) ||
    crashAfter < 0 ||
    crashAfter > ops.length
  )
    throw new RangeError(
      `Crash point ${crashAfter} is not between 0 and ${ops.length}`,
    );
  const durable = initialDisk(files);
  const memory: DiskState = {
    directory: { ...durable.directory },
    contents: { ...durable.contents },
  };
  let nextFile = Object.keys(files).length + 1;
  const fileOf = (name: string) => {
    const f = memory.directory[name];
    if (f === undefined) throw new RangeError(`No file ${name}`);
    return f;
  };
  for (const o of ops.slice(0, crashAfter)) {
    switch (o.op) {
      case 'create':
        if (o.name in memory.directory)
          throw new RangeError(`${o.name} already exists`);
        memory.directory[o.name] = nextFile;
        memory.contents[nextFile] = '';
        nextFile++;
        break;
      case 'write':
        memory.contents[fileOf(o.name)] = o.data;
        break;
      case 'fsync': {
        const f = fileOf(o.name);
        durable.contents[f] = memory.contents[f]!;
        break;
      }
      case 'rename': {
        const f = fileOf(o.from);
        delete memory.directory[o.from];
        memory.directory[o.to] = f;
        break;
      }
      case 'fsyncDir':
        durable.directory = { ...memory.directory };
        break;
      default:
        throw new TypeError(`Unknown op ${String((o as { op: unknown }).op)}`);
    }
  }
  return Object.fromEntries(
    Object.keys(durable.directory)
      .sort()
      .map((name) => [name, durable.contents[durable.directory[name]!] ?? '']),
  );
}

/** Every crash point of a sequence, from before the first operation. */
export function everyCrash(files: Record<string, string>, ops: Op[]) {
  return Array.from({ length: ops.length + 1 }, (_, i) => ({
    after: i,
    files: afterCrash(files, ops, i),
  }));
}

export const OLD = { 'config.txt': 'port=80' };
const NEW = 'port=8080';

/** save.c's sequence, as the model's operations. */
export const SAFE: Op[] = [
  { op: 'create', name: 'config.txt.tmp' },
  { op: 'write', name: 'config.txt.tmp', data: NEW },
  { op: 'fsync', name: 'config.txt.tmp' },
  { op: 'rename', from: 'config.txt.tmp', to: 'config.txt' },
  { op: 'fsyncDir' },
];

/** The same without fsync before the rename. */
export const UNSAFE: Op[] = [SAFE[0]!, SAFE[1]!, SAFE[3]!, SAFE[4]!];

export function describeOp(o: Op): string {
  switch (o.op) {
    case 'create':
      return `create ${o.name}`;
    case 'write':
      return `write "${o.data}" to ${o.name}`;
    case 'fsync':
      return `fsync ${o.name}`;
    case 'rename':
      return `rename ${o.from} to ${o.to}`;
    case 'fsyncDir':
      return 'fsync the directory';
  }
}

const show = (files: Record<string, string>) =>
  Object.entries(files)
    .map(([n, d]) => `${n}="${d}"`)
    .join(' ');

export function durabilityExample(): string {
  const line = (label: string, ops: Op[]) =>
    `${label}: ${everyCrash(OLD, ops)
      .map((c) => `${c.after} ${show(c.files)}`)
      .join(' | ')}`;
  return [line('safe', SAFE), line('no fsync before rename', UNSAFE)].join(
    '\n',
  );
}

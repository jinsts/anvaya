// A four-level page walk as x86-64 hardware does it and Linux builds it.
//
// Assumptions: 4 KiB pages; 48-bit virtual addresses, of which the model
// accepts only the lower, user half (0 to 2^47 − 1); four levels of 512
// eight-byte entries, so each table fills one 4 KiB page. Level 4 is the top
// table (Linux's pgd, Intel's PML4), level 1 the last (Linux's pte table).
// An entry with `frame` at level 3 or 2 maps a 1 GiB or 2 MiB huge page.
// Rights combine across the walk: an access may write only if every entry on
// its path is writable, and user code may touch a page only if every entry
// allows user access (supervisor writes obey the writable bits too, as with
// Linux's CR0.WP). The model leaves out the TLB, the accessed and dirty bits,
// no-execute, five-level tables and the kernel's upper half.

export const PAGE = 4096;
export const ENTRIES = 512;
export const LEVELS = [4, 3, 2, 1] as const;
export type Level = (typeof LEVELS)[number];
export const USER_LIMIT = 2 ** 47;

/** A present entry: a pointer to the next table, or a page frame. */
export type Entry =
  | { next: string; writable: boolean; user: boolean }
  | {
      /** The physical frame number: the frame's address / 4096. */
      frame: number;
      writable: boolean;
      user: boolean;
    };

/** One process's tables by name; missing indices are not present. */
export interface Space {
  root: string;
  tables: Record<string, Record<number, Entry>>;
}

export interface Access {
  address: number;
  write: boolean;
  user: boolean;
}

export type Result =
  | { physical: number }
  | { fault: 'not-present'; level: Level }
  | { fault: 'protection'; reason: 'user' | 'write' };

export interface Step {
  level: Level;
  table: string;
  index: number;
  entry: Entry | undefined;
}

/** Bits each level's index starts at: 39, 30, 21 and 12. */
export const SHIFT: Record<Level, number> = { 4: 39, 3: 30, 2: 21, 1: 12 };

/** The bytes one entry covers at each level: 512 GiB, 1 GiB, 2 MiB, 4 KiB. */
export const COVERS: Record<Level, number> = {
  4: 2 ** 39,
  3: 2 ** 30,
  2: 2 ** 21,
  1: 2 ** 12,
};

export interface Split {
  indices: Record<Level, number>;
  offset: number;
}

function checkAddress(address: number) {
  if (!Number.isInteger(address) || address < 0 || address >= USER_LIMIT)
    throw new RangeError(
      `Address ${address} is not a user-space address from 0 to 2^47 − 1`,
    );
}

/** Splits an address into its four 9-bit indices and 12-bit offset. */
export function split(address: number): Split {
  checkAddress(address);
  const field = (shift: number) => Math.floor(address / 2 ** shift) % ENTRIES;
  return {
    indices: { 4: field(39), 3: field(30), 2: field(21), 1: field(12) },
    offset: address % PAGE,
  };
}

/** Walks the tables for one access, returning each step and the result. */
export function walk(
  space: Space,
  access: Access,
): { steps: Step[]; result: Result } {
  const { indices } = split(access.address);
  const steps: Step[] = [];
  let name = space.root;
  let writable = true;
  let user = true;
  for (const level of LEVELS) {
    const table = space.tables[name];
    if (!table) throw new TypeError(`Unknown table ${name}`);
    const index = indices[level];
    const entry = table[index];
    steps.push({ level, table: name, index, entry });
    if (!entry) return { steps, result: { fault: 'not-present', level } };
    writable &&= entry.writable;
    user &&= entry.user;
    if ('next' in entry) {
      if (level === 1)
        throw new TypeError(`Table ${name} points past the last level`);
      name = entry.next;
      continue;
    }
    if (level === 4)
      throw new TypeError(`Table ${name} maps a frame at the top level`);
    const pages = COVERS[level] / PAGE;
    if (!Number.isInteger(entry.frame) || entry.frame < 0)
      throw new TypeError(`Frame ${entry.frame} is not a frame number`);
    if (entry.frame % pages !== 0)
      throw new TypeError(
        `Frame ${entry.frame} is not aligned to its ${COVERS[level] / 2 ** 20} MiB page`,
      );
    if (access.user && !user)
      return { steps, result: { fault: 'protection', reason: 'user' } };
    if (access.write && !writable)
      return { steps, result: { fault: 'protection', reason: 'write' } };
    const offset = access.address % COVERS[level];
    return { steps, result: { physical: entry.frame * PAGE + offset } };
  }
  throw new Error('unreachable');
}

/** The physical address, or the fault, for one access. */
export function translate(space: Space, access: Access): Result {
  return walk(space, access).result;
}

/**
 * The tables below the top one that mapping these 4 KiB pages needs: one
 * per distinct 512 GiB, 1 GiB and 2 MiB region the pages fall in.
 */
export function tablesFor(addresses: number[]): Record<3 | 2 | 1, number> {
  const regions = (level: Level) =>
    new Set(addresses.map((a) => Math.floor(a / COVERS[(level + 1) as Level])))
      .size;
  addresses.forEach(checkAddress);
  return { 3: regions(3), 2: regions(2), 1: regions(1) };
}

/** A flat table with one 8-byte entry per page of the user half, in bytes. */
export const FLAT_BYTES = (USER_LIMIT / PAGE) * 8;

// An illustrative address space shaped like a small server: code, a heap
// page, a 2 MiB huge page and a stack page. Frame numbers are invented.
const rw = { writable: true, user: true };
export const EXAMPLE: Space = {
  root: 'L4',
  tables: {
    L4: { 0: { next: 'L3-low', ...rw }, 255: { next: 'L3-high', ...rw } },
    'L3-low': { 0: { next: 'L2-low', ...rw } },
    'L2-low': {
      2: { next: 'L1-code', ...rw },
      3: { frame: 0x2400, ...rw },
    },
    'L1-code': {
      1: { frame: 0x1a3, writable: false, user: true },
      197: { frame: 0x7c2, ...rw },
      200: { frame: 0x10, writable: true, user: false },
    },
    'L3-high': { 511: { next: 'L2-high', ...rw } },
    'L2-high': { 511: { next: 'L1-stack', ...rw } },
    'L1-stack': { 510: { frame: 0x9e1, ...rw } },
  },
};

/** The accesses the lesson steps through, in order. */
export const EXAMPLE_ACCESSES: { label: string; access: Access }[] = [
  {
    label: 'read code at 0x401234',
    access: { address: 0x401234, write: false, user: true },
  },
  {
    label: 'write the stack at 0x7fffffffe010',
    access: { address: 0x7fffffffe010, write: true, user: true },
  },
  {
    label: 'read the huge page at 0x6abcde',
    access: { address: 0x6abcde, write: false, user: true },
  },
  {
    label: 'write code at 0x401234',
    access: { address: 0x401234, write: true, user: true },
  },
  {
    label: 'read 0x500000',
    access: { address: 0x500000, write: false, user: true },
  },
];

export const hex = (n: number) => `0x${n.toString(16)}`;

export function describe(result: Result): string {
  if ('physical' in result) return `physical ${hex(result.physical)}`;
  if (result.fault === 'not-present')
    return `page fault: not present at level ${result.level}`;
  return `page fault: ${result.reason === 'write' ? 'write to a read-only page' : 'user access to a kernel page'}`;
}

/** The lesson's expected output. */
export function pagingExample(): string {
  const lines = EXAMPLE_ACCESSES.map(
    ({ label, access }) => `${label}: ${describe(translate(EXAMPLE, access))}`,
  );
  const touched = (spacing: number) =>
    Array.from({ length: 512 }, (_, i) => 2 ** 44 + i * spacing);
  for (const [name, spacing] of [
    ['4 KiB', 2 ** 12],
    ['2 MiB', 2 ** 21],
    ['1 GiB', 2 ** 30],
  ] as const) {
    const t = tablesFor(touched(spacing));
    lines.push(
      `512 pages ${name} apart: ${t[3]} + ${t[2]} + ${t[1]} tables = ${(t[3] + t[2] + t[1]) * 4} KiB`,
    );
  }
  lines.push(`a flat table: ${FLAT_BYTES / 2 ** 30} GiB`);
  return lines.join('\n');
}

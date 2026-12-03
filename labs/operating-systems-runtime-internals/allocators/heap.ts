// A toy size-class allocator: why freed memory stays.
//
// Assumptions, chosen for teaching rather than taken from one allocator:
// small requests (1 to 2048 bytes) round up to a size class, a power of two
// from 16 to 2048 bytes, and are carved from 4 KiB pages that each hold one
// class. Each class keeps a free list of freed slots, newest first, and
// reuses them before carving a new slot. A page goes back to the operating
// system only when every slot on it is free; returned page addresses are
// reused lowest first. Larger requests get whole pages of their own, mapped
// and unmapped directly. The allocator may hold at most `limit` pages; a
// request that needs one more fails and gets null, as malloc does. Real
// allocators add per-thread caches,
// arenas, coalescing of neighbouring free blocks and delays before returning
// memory; the model leaves them out.

export const PAGE = 4096;
export const CLASSES = [16, 32, 64, 128, 256, 512, 1024, 2048] as const;
export const SMALL_BASE = 0x10000;
export const LARGE_BASE = 0x7f0000000000;

export type Op =
  { op: 'alloc'; id: string; size: number } | { op: 'free'; id: string };

export interface PageView {
  address: number;
  /** The size class, or 'large' for a page of a large allocation. */
  kind: number | 'large';
  /** For a small page, the id in each slot, or null when free. */
  slots: (string | null)[];
}

export interface State {
  pages: PageView[];
  /** Bytes the program asked for and has not freed. */
  live: number;
  /** Bytes of pages the allocator holds from the operating system. */
  held: number;
}

export interface Result extends State {
  /** The address each allocation got, or null if it failed. */
  addresses: Record<string, number | null>;
}

interface SmallPage {
  address: number;
  size: number;
  slots: (string | null)[];
  carved: number;
}
interface Block {
  address: number;
  size: number;
  pages: number;
  page?: SmallPage;
}

export function classFor(size: number): number {
  if (!Number.isInteger(size) || size < 1)
    throw new RangeError(
      `Size ${size} is not a positive whole number of bytes`,
    );
  const c = CLASSES.find((k) => k >= size);
  if (c === undefined) throw new RangeError(`Size ${size} is not small`);
  return c;
}

export class Heap {
  private small: SmallPage[] = [];
  private large: { address: number; pages: number }[] = [];
  private freeLists = new Map<number, number[]>();
  private returned: number[] = [];
  private nextSmall = SMALL_BASE;
  private nextLarge = LARGE_BASE;
  private blocks = new Map<string, Block>();
  private used = new Set<string>();
  readonly limit: number;
  constructor(limit: number) {
    if (!Number.isInteger(limit) || limit < 0)
      throw new RangeError(`Limit ${limit} is not a number of pages`);
    this.limit = limit;
  }

  private pagesHeld() {
    return this.small.length + this.large.reduce((n, l) => n + l.pages, 0);
  }

  alloc(id: string, size: number): number | null {
    if (this.used.has(id)) throw new RangeError(`Id ${id} was already used`);
    if (!Number.isInteger(size) || size < 1)
      throw new RangeError(
        `Size ${size} is not a positive whole number of bytes`,
      );
    this.used.add(id);
    if (size > CLASSES.at(-1)!) {
      const pages = Math.ceil(size / PAGE);
      if (this.pagesHeld() + pages > this.limit) return null;
      const address = this.nextLarge;
      this.nextLarge += pages * PAGE;
      this.large.push({ address, pages });
      this.blocks.set(id, { address, size, pages });
      return address;
    }
    const cls = classFor(size);
    const list = this.freeLists.get(cls) ?? [];
    let address = list.pop();
    let page: SmallPage | undefined;
    if (address !== undefined) {
      page = this.small.find(
        (p) => p.address === Math.floor(address! / PAGE) * PAGE,
      )!;
    } else {
      page = this.small.find(
        (p) => p.size === cls && p.carved < p.slots.length,
      );
      if (!page) {
        if (this.pagesHeld() + 1 > this.limit) return null;
        this.returned.sort((a, b) => a - b);
        const at = this.returned.shift() ?? this.nextSmall;
        if (at === this.nextSmall) this.nextSmall += PAGE;
        page = {
          address: at,
          size: cls,
          slots: Array(PAGE / cls).fill(null),
          carved: 0,
        };
        this.small.push(page);
        this.small.sort((a, b) => a.address - b.address);
      }
      address = page.address + page.carved * cls;
      page.carved++;
    }
    page.slots[(address - page.address) / cls] = id;
    this.freeLists.set(cls, list);
    this.blocks.set(id, { address, size, pages: 0, page });
    return address;
  }

  free(id: string) {
    const block = this.blocks.get(id);
    if (!block) throw new RangeError(`Id ${id} is not allocated`);
    this.blocks.delete(id);
    if (!block.page) {
      this.large = this.large.filter((l) => l.address !== block.address);
      return;
    }
    const page = block.page;
    page.slots[(block.address - page.address) / page.size] = null;
    const list = this.freeLists.get(page.size)!;
    if (page.slots.some((s) => s !== null)) {
      list.push(block.address);
      return;
    }
    // The page is empty: drop its slots from the free list and return it.
    this.freeLists.set(
      page.size,
      list.filter((a) => a < page.address || a >= page.address + PAGE),
    );
    this.small = this.small.filter((p) => p !== page);
    this.returned.push(page.address);
  }

  state(): State {
    const pages: PageView[] = [
      ...this.small.map((p) => ({
        address: p.address,
        kind: p.size,
        slots: [...p.slots],
      })),
      ...this.large.map((l) => ({
        address: l.address,
        kind: 'large' as const,
        slots: [],
      })),
    ];
    const live = [...this.blocks.values()].reduce((n, b) => n + b.size, 0);
    return { pages, live, held: this.pagesHeld() * PAGE };
  }
}

/** Runs the operations; the result holds every address and the end state. */
export function run(ops: Op[], limit: number): Result {
  const heap = new Heap(limit);
  const addresses: Record<string, number | null> = {};
  for (const o of ops) {
    if (o.op === 'alloc') addresses[o.id] = heap.alloc(o.id, o.size);
    else if (o.op === 'free') heap.free(o.id);
    else
      throw new TypeError(`Unknown op ${(o as { op: unknown }).op as string}`);
  }
  return { addresses, ...heap.state() };
}

/** The state after each operation, for the stepper and its table. */
export function steps(ops: Op[], limit: number) {
  const heap = new Heap(limit);
  return ops.map((o) => {
    const address =
      o.op === 'alloc'
        ? heap.alloc(o.id, o.size)
        : (heap.free(o.id), undefined);
    return { op: o, address, ...heap.state() };
  });
}

/**
 * The lesson's example: a burst of 64-byte requests fills two pages, most
 * are freed but one on each page stays live, then a 48-byte request reuses
 * the newest free slot and a large request gets pages of its own.
 */
export const EXAMPLE: Op[] = [
  ...Array.from({ length: 128 }, (_, i): Op => ({
    op: 'alloc',
    id: `r${i}`,
    size: 64,
  })),
  ...Array.from({ length: 128 }, (_, i): Op => ({
    op: 'free',
    id: `r${i}`,
  })).filter((_, i) => i !== 5 && i !== 70),
  { op: 'alloc', id: 'x', size: 48 },
  { op: 'alloc', id: 'big', size: 10000 },
  { op: 'free', id: 'big' },
];

export const hex = (n: number) => `0x${n.toString(16)}`;

export function allocatorExample(): string {
  const r = run(EXAMPLE, 16);
  const s = steps(EXAMPLE, 16);
  const at = (op: Op['op'], id: string) =>
    s.find((x) => x.op.op === op && x.op.id === id)!;
  const afterFrees = at('free', 'r127');
  const lastFreed = EXAMPLE.filter((o) => o.op === 'free').at(-2)!.id;
  const afterBig = at('alloc', 'big');
  return [
    `after 128 allocations of 64 bytes: ${at('alloc', 'r127').pages.length} pages, ${at('alloc', 'r127').held} bytes held for ${at('alloc', 'r127').live} live`,
    `after freeing all but r5 and r70: ${afterFrees.pages.length} pages, ${afterFrees.held} bytes held for ${afterFrees.live} live`,
    `x (48 bytes) at ${hex(r.addresses.x!)}, the slot ${lastFreed} freed last`,
    `big (10000 bytes) at ${hex(r.addresses.big!)}: ${afterBig.held - afterFrees.held} more bytes held, returned when freed`,
    `at the end: ${r.pages.length} pages, ${r.held} bytes held for ${r.live} live`,
  ].join('\n');
}

/** The stepper's ten operations, with a page limit of 8. */
export const STEPPED: Op[] = [
  { op: 'alloc', id: 'A', size: 64 },
  { op: 'alloc', id: 'B', size: 64 },
  { op: 'alloc', id: 'C', size: 48 },
  { op: 'alloc', id: 'D', size: 200 },
  { op: 'free', id: 'B' },
  { op: 'alloc', id: 'E', size: 60 },
  { op: 'free', id: 'D' },
  { op: 'alloc', id: 'F', size: 5000 },
  { op: 'free', id: 'F' },
  { op: 'free', id: 'A' },
  { op: 'free', id: 'C' },
];
export const STEPPED_LIMIT = 8;

export function describeOp(o: Op): string {
  return o.op === 'alloc' ? `malloc ${o.id}, ${o.size} bytes` : `free ${o.id}`;
}

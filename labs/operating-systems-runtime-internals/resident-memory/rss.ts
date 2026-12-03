// Resident set size (RSS), proportional set size (PSS) and unique set size
// (USS) of processes that share physical pages.
//
// Assumptions: 4 KiB pages. Each process lists the physical pages it has
// resident, by an identifier that is the same wherever the page is shared.
// RSS counts every resident page in full; PSS divides each page by the
// number of processes that map it; USS counts only pages no other process
// maps. Results are in KiB, PSS rounded down. The model counts only what is
// listed: it leaves out page tables, kernel memory and the page cache's pages
// that no process maps, and it treats a page as shared whoever maps it.

export const PAGE_KIB = 4;

/** Resident pages by process, each a list of physical page identifiers. */
export type Mappings = Record<string, string[]>;

export interface Usage {
  rss: number;
  pss: number;
  uss: number;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function usage(mappings: Mappings): Record<string, Usage> {
  const sharers = new Map<string, number>();
  for (const [name, pages] of Object.entries(mappings)) {
    if (!Array.isArray(pages))
      throw new TypeError(`Process ${name} has no page list`);
    const seen = new Set<string>();
    for (const page of pages) {
      if (typeof page !== 'string' || page === '')
        throw new RangeError(`Process ${name} lists an empty page`);
      if (seen.has(page))
        throw new RangeError(`Process ${name} lists page ${page} twice`);
      seen.add(page);
      sharers.set(page, (sharers.get(page) ?? 0) + 1);
    }
  }
  // PSS exactly, as a fraction over the least common multiple of the
  // sharer counts, then rounded down once.
  const lcm = [...new Set(sharers.values())].reduce(
    (l, n) => (l * n) / gcd(l, n),
    1,
  );
  const result: Record<string, Usage> = {};
  for (const [name, pages] of Object.entries(mappings)) {
    let numerator = 0;
    let unique = 0;
    for (const page of pages) {
      const n = sharers.get(page)!;
      numerator += (PAGE_KIB * lcm) / n;
      if (n === 1) unique++;
    }
    result[name] = {
      rss: pages.length * PAGE_KIB,
      pss: Math.floor(numerator / lcm),
      uss: unique * PAGE_KIB,
    };
  }
  return result;
}

const range = (prefix: string, from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => `${prefix}${from + i}`);

/**
 * The two mappings rss.c builds: a 256-page file that P1 to P4 all read,
 * and 256 anonymous pages P1 wrote before forking P2 to P4, of which P4
 * then wrote the first 128.
 */
export function recordedMappings(): Record<'file' | 'anon', Mappings> {
  const file = range('f', 0, 256);
  const anon = range('a', 0, 256);
  return {
    file: { P1: file, P2: file, P3: file, P4: file },
    anon: {
      P1: anon,
      P2: anon,
      P3: anon,
      P4: [...range('p4-', 0, 128), ...range('a', 128, 256)],
    },
  };
}

/** The lesson's worked example: a launcher and two workers. */
export const EXAMPLE: Mappings = {
  launcher: ['code0', 'code1', 'lib0', 'lib1', 'lib2', 'heap0'],
  worker1: ['code0', 'code1', 'lib0', 'lib1', 'lib2', 'heap1', 'heap2'],
  worker2: ['code0', 'code1', 'lib0', 'lib1', 'lib2', 'heap3', 'heap4'],
};

export function rssExample(): string {
  const u = usage(EXAMPLE);
  const lines = Object.entries(u).map(
    ([name, x]) =>
      `${name}: RSS ${x.rss} KiB, PSS ${x.pss} KiB, USS ${x.uss} KiB`,
  );
  const sum = (k: keyof Usage) =>
    Object.values(u).reduce((s, x) => s + x[k], 0);
  const distinct = new Set(Object.values(EXAMPLE).flat()).size * PAGE_KIB;
  lines.push(
    `sum of RSS ${sum('rss')} KiB, sum of PSS ${sum('pss')} KiB, pages in memory ${distinct} KiB`,
  );
  return lines.join('\n');
}

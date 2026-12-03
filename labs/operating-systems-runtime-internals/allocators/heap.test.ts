import { describe as group, expect, it } from 'vitest';
import {
  EXAMPLE,
  Heap,
  LARGE_BASE,
  SMALL_BASE,
  allocatorExample,
  classFor,
  run,
  steps,
  type Op,
} from './heap';
import recording from './heap.json';

const a = (id: string, size: number): Op => ({ op: 'alloc', id, size });
const f = (id: string): Op => ({ op: 'free', id });

it('prints the lesson example', () => {
  expect(allocatorExample()).toBe(
    'after 128 allocations of 64 bytes: 2 pages, 8192 bytes held for 8192 live\nafter freeing all but r5 and r70: 2 pages, 8192 bytes held for 128 live\nx (48 bytes) at 0x11fc0, the slot r127 freed last\nbig (10000 bytes) at 0x7f0000000000: 12288 more bytes held, returned when freed\nat the end: 2 pages, 8192 bytes held for 176 live',
  );
});

group('the allocator', () => {
  it('rounds each request up to its size class', () => {
    expect([1, 16, 17, 64, 65, 2048].map(classFor)).toEqual([
      16, 16, 32, 64, 128, 2048,
    ]);
    expect(() => classFor(2049)).toThrow(/not small/);
  });
  it('carves slots in address order within one page per class', () => {
    const r = run([a('p', 8), a('q', 8), a('r', 300)], 4);
    expect(r.addresses).toEqual({
      p: SMALL_BASE,
      q: SMALL_BASE + 16,
      r: SMALL_BASE + 4096,
    });
  });
  it('drops an emptied page’s slots from the free list', () => {
    // p and q share a page; both freed, the page goes back. The next
    // request must not reuse a slot of the returned page through the list.
    const r = run([a('p', 64), a('q', 64), f('p'), f('q'), a('s', 64)], 4);
    expect(r.addresses.s).toBe(SMALL_BASE);
    expect(r.held).toBe(4096);
  });
  it('lets one live block per page pin every page', () => {
    // 64 blocks of 64 bytes fill a page; keep one block in each of 4 pages.
    const ops: Op[] = [];
    for (let i = 0; i < 256; i++) ops.push(a(`b${i}`, 64));
    for (let i = 0; i < 256; i++) if (i % 64 !== 0) ops.push(f(`b${i}`));
    const r = run(ops, 8);
    expect([r.pages.length, r.held, r.live]).toEqual([4, 16384, 256]);
  });
  it('never reuses a large block’s addresses', () => {
    const r = run([a('x', 3000), f('x'), a('y', 3000)], 4);
    expect(r.addresses).toEqual({ x: LARGE_BASE, y: LARGE_BASE + 4096 });
  });
  it('fails a request past the limit without changing anything', () => {
    const heap = new Heap(1);
    expect(heap.alloc('p', 5000)).toBeNull();
    expect(heap.state().held).toBe(0);
  });
  it('answers card 01’s prediction', () => {
    const r = run(
      [a('p', 100), a('q', 120), f('p'), a('r', 30), a('s', 128)],
      4,
    );
    expect(r.addresses).toEqual({
      p: 0x10000,
      q: 0x10080,
      r: 0x11000,
      s: 0x10000,
    });
    expect([r.held, r.live]).toEqual([8192, 278]);
  });
  it('refuses impossible operations', () => {
    expect(() => run([f('nope')], 4)).toThrow(/not allocated/);
    expect(() => run([a('p', 1.5)], 4)).toThrow(RangeError);
    expect(() => new Heap(-1)).toThrow(RangeError);
    expect(() => run([{ op: 'grow', id: 'p' } as unknown as Op], 4)).toThrow(
      TypeError,
    );
  });
  it('records the state after every operation', () => {
    const s = steps(EXAMPLE, 16);
    expect(s).toHaveLength(EXAMPLE.length);
    expect(s.at(-1)!.held).toBe(8192);
  });
});

group('the glibc recording', () => {
  // The lesson says: freeing 63 of every 64 blocks left the resident size
  // where it was; freeing the rest still left most of it until
  // malloc_trim(0); the trim returned most of the heap; the 8 MiB block
  // raised the resident size by about 8 MiB and freeing it gave that back
  // at once. It holds in every round.
  const rounds = [...new Set(recording.records.map((r) => r.round))];
  const kib = (step: string, round: number) =>
    recording.records.find((r) => r.step === step && r.round === round)!
      .residentKiB;
  it('kept freed small blocks resident until a trim', () => {
    expect(rounds.length).toBe(5);
    for (const r of rounds) {
      const grown = kib('allocated', r) - kib('start', r);
      expect(grown).toBeGreaterThan(10 * 1024);
      expect(kib('kept-one-in-64', r)).toBe(kib('allocated', r));
      expect(kib('freed-all', r)).toBe(kib('trimmed-one-in-64', r));
      expect(kib('freed-all', r) - kib('start', r)).toBeGreaterThan(
        0.75 * grown,
      );
      expect(kib('trimmed-all', r) - kib('start', r)).toBeLessThan(
        0.25 * grown,
      );
    }
  });
  it('returned the large block as soon as it was freed', () => {
    for (const r of rounds) {
      const added = kib('large-written', r) - kib('trimmed-all', r);
      expect(added / 8192).toBeGreaterThan(0.95);
      expect(added / 8192).toBeLessThan(1.05);
      expect(kib('large-freed', r) - kib('trimmed-all', r)).toBeLessThan(
        0.05 * 8192,
      );
    }
  });
  it('recorded the C library and where it ran', () => {
    expect(recording.glibc).toMatch(/^2\.\d+$/);
    expect(recording.environment).toContain('not the owner');
  });
});

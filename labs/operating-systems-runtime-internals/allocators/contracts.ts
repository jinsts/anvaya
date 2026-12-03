import { expect, it } from 'vitest';
import type { Op } from './heap';
// solve(ops, limit) runs alloc and free operations through a toy size-class
// allocator and returns the address each alloc got (null when it failed),
// the bytes the program still has allocated (`live`, as requested) and the
// bytes of pages the allocator holds (`held`). Requests of 1 to 2048 bytes
// round up to a power of two from 16 to 2048 and are carved, in address
// order, from 4 KiB pages of one class starting at 0x10000; freed slots are
// reused newest first; a page whose slots are all free goes back to the
// system, and the lowest returned page address is reused first. Larger
// requests get their own whole pages from 0x7f0000000000 upwards, never
// reused, returned when freed. At most `limit` pages may be held. Throw a
// RangeError for a size that is not a positive whole number, an id already
// used, or a free of an id that is not allocated.
type Out = {
  addresses: Record<string, number | null>;
  live: number;
  held: number;
};
const a = (id: string, size: number): Op => ({ op: 'alloc', id, size });
const f = (id: string): Op => ({ op: 'free', id });

export function contracts(solve: (ops: Op[], limit: number) => Out) {
  it('unseen case 1: three 16-byte blocks side by side', () =>
    expect(solve([a('p', 16), a('q', 16), a('r', 10)], 4)).toEqual({
      addresses: { p: 0x10000, q: 0x10010, r: 0x10020 },
      live: 42,
      held: 4096,
    }));
  it('unseen case 2: two sizes, two pages', () =>
    expect(solve([a('p', 17), a('q', 100)], 4)).toEqual({
      addresses: { p: 0x10000, q: 0x11000 },
      live: 117,
      held: 8192,
    }));
  it('unseen case 3: newest freed slot first', () =>
    expect(
      solve([a('p', 32), a('q', 32), a('r', 32), f('p'), f('r'), a('s', 20)], 4)
        .addresses.s,
    ).toBe(0x10040));
  it('unseen case 4: an emptied page is returned and reused', () =>
    expect(solve([a('p', 1024), a('q', 16), f('p'), a('r', 512)], 4)).toEqual({
      addresses: { p: 0x10000, q: 0x11000, r: 0x10000 },
      live: 528,
      held: 8192,
    }));
  it('unseen case 5: one live block keeps its page', () => {
    const ops: Op[] = [];
    for (let i = 0; i < 256; i++) ops.push(a(`b${i}`, 16));
    for (let i = 1; i < 256; i++) ops.push(f(`b${i}`));
    const out = solve(ops, 4);
    expect([out.live, out.held]).toEqual([16, 4096]);
  });
  it('unseen case 6: a large block gets pages of its own', () => {
    expect(solve([a('big', 5000)], 4)).toEqual({
      addresses: { big: 0x7f0000000000 },
      live: 5000,
      held: 8192,
    });
    expect(solve([a('big', 5000), f('big')], 4).held).toBe(0);
  });
  it('unseen case 7: the page limit is reached', () =>
    expect(solve([a('p', 16), a('q', 32), a('r', 16)], 1)).toEqual({
      addresses: { p: 0x10000, q: null, r: 0x10010 },
      live: 32,
      held: 4096,
    }));
  it('unseen case 8: a double free', () =>
    expect(() => solve([a('p', 16), f('p'), f('p')], 4)).toThrow(RangeError));
  it('unseen case 9: a size of zero', () =>
    expect(() => solve([a('p', 0)], 4)).toThrow(RangeError));
  it('unseen case 10: an id used twice', () =>
    expect(() => solve([a('p', 16), f('p'), a('p', 16)], 4)).toThrow(
      RangeError,
    ));
}

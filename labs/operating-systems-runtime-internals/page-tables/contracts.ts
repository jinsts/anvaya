import { expect, it } from 'vitest';
import type { Access, Result, Space } from './paging';
// solve(space, access) walks a four-level x86-64 page table for one access
// and returns { physical } or the fault: { fault: 'not-present', level } for
// the first level whose entry is missing (4 is the top), or { fault:
// 'protection', reason } when the page is reached but the access is not
// allowed: 'user' if a user access meets any entry without user rights
// (checked first), else 'write' if a write meets any entry that is not
// writable, whoever writes. An entry with `frame` at level 3 or 2 maps a 1 GiB
// or 2 MiB page. Throw a RangeError for an address that is not an integer from
// 0 to 2^47 − 1, and a TypeError for a missing table, a frame at level 4, a
// pointer at level 1, or a huge frame not aligned to its page size.
const rw = { writable: true, user: true };
const SPACE: Space = {
  root: 'top',
  tables: {
    top: { 1: { next: 'mid', ...rw }, 3: { next: 'kern', ...rw } },
    mid: {
      2: { next: 'dir', ...rw },
      5: { frame: 0x40000, ...rw },
      6: { frame: 0x40100, ...rw },
    },
    dir: {
      0: { next: 'leaf', ...rw },
      1: { next: 'ro', writable: false, user: true },
    },
    leaf: { 7: { frame: 0x123, ...rw }, 8: { frame: 0x124, ...rw } },
    ro: { 0: { frame: 0x555, ...rw } },
    kern: { 0: { next: 'kdir', writable: true, user: false } },
    kdir: { 0: { next: 'kleaf', ...rw } },
    kleaf: { 0: { frame: 0x77, ...rw } },
  },
};
// Addresses built from their fields: 512 GiB, 1 GiB, 2 MiB, 4 KiB, offset.
const at = (l4: number, l3: number, l2: number, l1: number, offset: number) =>
  l4 * 2 ** 39 + l3 * 2 ** 30 + l2 * 2 ** 21 + l1 * 2 ** 12 + offset;
const user = (address: number, write = false): Access => ({
  address,
  write,
  user: true,
});

export function contracts(solve: (space: Space, access: Access) => Result) {
  it('unseen case 1: a read through all four levels', () =>
    expect(solve(SPACE, user(at(1, 2, 0, 7, 0x2a)))).toEqual({
      physical: 0x12302a,
    }));
  it('unseen case 2: the last byte of a page', () =>
    expect(solve(SPACE, user(at(1, 2, 0, 8, 0xfff), true))).toEqual({
      physical: 0x124fff,
    }));
  it('unseen case 3: a missing entry at level 3', () =>
    expect(solve(SPACE, user(at(1, 4, 0, 0, 0)))).toEqual({
      fault: 'not-present',
      level: 3,
    }));
  it('unseen case 4: a 1 GiB page keeps 30 bits of offset', () =>
    expect(solve(SPACE, user(at(1, 5, 3, 9, 0x10)))).toEqual({
      physical: 0x40000 * 4096 + 3 * 2 ** 21 + 9 * 4096 + 0x10,
    }));
  it('unseen case 5: a read-only directory forbids writes below it', () =>
    expect(solve(SPACE, user(at(1, 2, 1, 0, 4), true))).toEqual({
      fault: 'protection',
      reason: 'write',
    }));
  it('unseen case 6: user code reaches a kernel-only page', () =>
    expect(solve(SPACE, user(at(3, 0, 0, 0, 0), true))).toEqual({
      fault: 'protection',
      reason: 'user',
    }));
  it('unseen case 7: the kernel may read that page', () =>
    expect(
      solve(SPACE, { address: at(3, 0, 0, 0, 8), write: false, user: false }),
    ).toEqual({ physical: 0x77008 }));
  it('unseen case 8: the first address past the user half', () =>
    expect(() => solve(SPACE, user(2 ** 47))).toThrow(RangeError));
  it('unseen case 9: an entry pointing at a missing table', () =>
    expect(() =>
      solve(
        { root: 'top', tables: { top: { 0: { next: 'gone', ...rw } } } },
        user(0),
      ),
    ).toThrow(TypeError));
  it('unseen case 10: a 1 GiB frame that is not aligned', () =>
    expect(() => solve(SPACE, user(at(1, 6, 0, 0, 0)))).toThrow(TypeError));
}

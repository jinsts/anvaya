import { describe as group, expect, it } from 'vitest';
import {
  EXAMPLE,
  FLAT_BYTES,
  pagingExample,
  split,
  tablesFor,
  translate,
  walk,
  type Space,
} from './paging';
import recording from './tables.json';

const rw = { writable: true, user: true };
const read = (address: number) => ({ address, write: false, user: true });

it('prints the lesson example', () => {
  expect(pagingExample()).toBe(
    'read code at 0x401234: physical 0x1a3234\nwrite the stack at 0x7fffffffe010: physical 0x9e1010\nread the huge page at 0x6abcde: physical 0x24abcde\nwrite code at 0x401234: page fault: write to a read-only page\nread 0x500000: page fault: not present at level 1\n512 pages 4 KiB apart: 1 + 1 + 1 tables = 12 KiB\n512 pages 2 MiB apart: 1 + 1 + 512 tables = 2056 KiB\n512 pages 1 GiB apart: 1 + 512 + 512 tables = 4100 KiB\na flat table: 256 GiB',
  );
});

group('split', () => {
  it('takes four 9-bit indices and a 12-bit offset', () => {
    // 0x7fffffffe010 by hand: bits 47–39 are 0xff, the next three fields
    // are all ones except the last, which is 0x1fe, and the offset 0x010.
    expect(split(0x7fffffffe010)).toEqual({
      indices: { 4: 255, 3: 511, 2: 511, 1: 510 },
      offset: 0x10,
    });
    expect(split(0)).toEqual({
      indices: { 4: 0, 3: 0, 2: 0, 1: 0 },
      offset: 0,
    });
  });
  it('refuses addresses outside the user half', () => {
    for (const bad of [-1, 2 ** 47, 1.5, Number.NaN])
      expect(() => split(bad)).toThrow(RangeError);
    expect(split(2 ** 47 - 1).indices[4]).toBe(255);
  });
});

group('translate', () => {
  it('keeps the offset and replaces the page number with the frame', () => {
    expect(translate(EXAMPLE, read(0x401fff))).toEqual({
      physical: 0x1a3fff,
    });
  });
  it('stops at the first missing level', () => {
    expect(walk(EXAMPLE, read(0x40000000)).steps).toHaveLength(2);
    expect(translate(EXAMPLE, read(0x40000000))).toEqual({
      fault: 'not-present',
      level: 3,
    });
    expect(translate(EXAMPLE, read(2 ** 40))).toEqual({
      fault: 'not-present',
      level: 4,
    });
  });
  it('maps a huge page at level 2 with a 21-bit offset', () => {
    const { steps, result } = walk(EXAMPLE, read(0x7fffff));
    expect(steps.map((s) => s.level)).toEqual([4, 3, 2]);
    expect(result).toEqual({ physical: 0x2400000 + 0x1fffff });
  });
  it('combines rights across levels', () => {
    const space: Space = {
      root: 'a',
      tables: {
        a: { 0: { next: 'b', ...rw } },
        b: { 0: { next: 'c', writable: false, user: true } },
        c: { 0: { next: 'd', ...rw } },
        d: { 0: { frame: 5, ...rw } },
      },
    };
    expect(translate(space, { address: 8, write: true, user: true })).toEqual({
      fault: 'protection',
      reason: 'write',
    });
    expect(translate(space, read(8))).toEqual({ physical: 5 * 4096 + 8 });
  });
  it('checks user access before writing', () => {
    expect(
      translate(EXAMPLE, { address: 0x4c8000, write: true, user: true }),
    ).toEqual({ fault: 'protection', reason: 'user' });
    expect(
      translate(EXAMPLE, { address: 0x4c8000, write: true, user: false }),
    ).toEqual({ physical: 0x10000 });
  });
  it('refuses malformed tables', () => {
    const space = (tables: Space['tables']): Space => ({ root: 'a', tables });
    expect(() => translate(space({}), read(0))).toThrow(/Unknown table a/);
    expect(() =>
      translate(space({ a: { 0: { frame: 0, ...rw } } }), read(0)),
    ).toThrow(TypeError);
    expect(() =>
      translate(
        space({
          a: { 0: { next: 'b', ...rw } },
          b: { 0: { next: 'c', ...rw } },
          c: { 0: { frame: 3, ...rw } },
        }),
        read(0),
      ),
    ).toThrow(/not aligned to its 2 MiB page/);
  });
});

group('tablesFor', () => {
  it('counts one table per region each level covers', () => {
    expect(tablesFor([0x401000, 0x4c5000, 0x7fffffffe000])).toEqual({
      3: 2,
      2: 2,
      1: 2,
    });
    expect(tablesFor([])).toEqual({ 3: 0, 2: 0, 1: 0 });
  });
  it('answers practice card 02: eleven tables with the top one', () => {
    const t = tablesFor([
      0x400000, 0x401000, 0x600000, 0x7f0000000000, 0x7ffffffde000,
    ]);
    expect(t).toEqual({ 3: 3, 2: 3, 1: 4 });
    expect((1 + t[3] + t[2] + t[1]) * 4).toBe(44);
  });
  it('is far smaller than a flat table', () => {
    expect(FLAT_BYTES).toBe(256 * 2 ** 30);
  });
});

group('the recording', () => {
  // tables.c writes 512 pages at 16 TiB, 4 KiB, 2 MiB or 1 GiB apart, and
  // reads VmPTE before and after. The lesson says the kernel allocated
  // exactly the tables the model counts, every round.
  const at = 2 ** 44;
  it('added exactly the model’s tables, in every round', () => {
    expect(recording.records).toHaveLength(15);
    for (const r of recording.records) {
      const t = tablesFor(
        Array.from({ length: r.pages }, (_, i) => at + i * r.spacing),
      );
      expect(r.pteKbAfter - r.pteKbBefore).toBe((t[3] + t[2] + t[1]) * 4);
    }
  });
  it('started from tens of KiB of tables', () => {
    for (const r of recording.records) expect(r.pteKbBefore).toBeLessThan(100);
  });
  it('recorded where it ran', () => {
    expect(recording.environment).toContain('not the owner');
    expect(recording.kernel).toMatch(/^\d+\.\d+/);
  });
});

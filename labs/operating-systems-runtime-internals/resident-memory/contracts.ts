import { expect, it } from 'vitest';
import type { Mappings, Usage } from './rss';
// solve(mappings) takes, for each process, the identifiers of the physical
// pages it has resident (4 KiB each; the same identifier in two processes is
// one shared page) and returns each process's RSS, PSS and USS in KiB: RSS
// counts every page in full, PSS divides each page by the number of processes
// that map it and rounds the exact total down to a whole KiB, and USS counts
// only pages no other process maps. Throw a RangeError for an empty
// identifier or one a process lists twice, and a TypeError for a process
// whose pages are not a list.
export function contracts(
  solve: (mappings: Mappings) => Record<string, Usage>,
) {
  it('unseen case 1: one process with private pages', () =>
    expect(solve({ a: ['p', 'q', 'r'] })).toEqual({
      a: { rss: 12, pss: 12, uss: 12 },
    }));
  it('unseen case 2: two processes share two pages', () =>
    expect(solve({ a: ['s', 't', 'u'], b: ['s', 't', 'v'] })).toEqual({
      a: { rss: 12, pss: 8, uss: 4 },
      b: { rss: 12, pss: 8, uss: 4 },
    }));
  it('unseen case 3: one page shared three ways', () =>
    expect(solve({ a: ['z'], b: ['z'], c: ['z'] })).toEqual({
      a: { rss: 4, pss: 1, uss: 0 },
      b: { rss: 4, pss: 1, uss: 0 },
      c: { rss: 4, pss: 1, uss: 0 },
    }));
  it('unseen case 4: a process with nothing resident', () =>
    expect(solve({ a: [], b: ['k'] })).toEqual({
      a: { rss: 0, pss: 0, uss: 0 },
      b: { rss: 4, pss: 4, uss: 4 },
    }));
  it('unseen case 5: thirds that add up to whole pages', () =>
    expect(
      solve({
        a: ['m', 'n', 'o', 'w'],
        b: ['m', 'n', 'o'],
        c: ['m', 'n', 'o'],
      }),
    ).toEqual({
      a: { rss: 16, pss: 8, uss: 4 },
      b: { rss: 12, pss: 4, uss: 0 },
      c: { rss: 12, pss: 4, uss: 0 },
    }));
  it('unseen case 6: halves and quarters', () =>
    expect(solve({ a: ['h', 'j'], b: ['h', 'j'], c: ['j'], d: ['j'] })).toEqual(
      {
        a: { rss: 8, pss: 3, uss: 0 },
        b: { rss: 8, pss: 3, uss: 0 },
        c: { rss: 4, pss: 1, uss: 0 },
        d: { rss: 4, pss: 1, uss: 0 },
      },
    ));
  it('unseen case 7: a page listed twice by one process', () =>
    expect(() => solve({ a: ['p', 'p'] })).toThrow(RangeError));
  it('unseen case 8: an empty page identifier', () =>
    expect(() => solve({ a: ['p'], b: [''] })).toThrow(RangeError));
  it('unseen case 9: pages that are not a list', () =>
    expect(() => solve({ a: 'p' } as unknown as Mappings)).toThrow(TypeError));
}

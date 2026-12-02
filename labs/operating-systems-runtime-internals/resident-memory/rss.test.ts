import { describe as group, expect, it } from 'vitest';
import {
  EXAMPLE,
  recordedMappings,
  rssExample,
  usage,
  type Mappings,
} from './rss';
import rss from './rss.json';
import cache from './cache.json';

it('prints the lesson example', () => {
  expect(rssExample()).toBe(
    'launcher: RSS 24 KiB, PSS 10 KiB, USS 4 KiB\nworker1: RSS 28 KiB, PSS 14 KiB, USS 8 KiB\nworker2: RSS 28 KiB, PSS 14 KiB, USS 8 KiB\nsum of RSS 80 KiB, sum of PSS 38 KiB, pages in memory 40 KiB',
  );
});

group('usage', () => {
  it('divides a shared page among the processes that map it', () => {
    expect(usage({ a: ['x', 'y'], b: ['x'] })).toEqual({
      a: { rss: 8, pss: 6, uss: 4 },
      b: { rss: 4, pss: 2, uss: 0 },
    });
  });
  it('rounds the exact total down once, not each page', () => {
    // Three pages, each shared by three processes: exactly 4 KiB each.
    const shared = ['p', 'q', 'r'];
    const u = usage({ a: shared, b: shared, c: shared });
    expect(u.a!.pss).toBe(4);
  });
  it('sums PSS to the pages in memory, less rounding', () => {
    const u = usage(EXAMPLE);
    const pss = Object.values(u).reduce((s, x) => s + x.pss, 0);
    const pages = new Set(Object.values(EXAMPLE).flat()).size * 4;
    expect(pss).toBeLessThanOrEqual(pages);
    expect(pss).toBeGreaterThan(pages - Object.keys(u).length);
  });
  it('answers card 01’s prediction', () => {
    expect(usage({ a: ['x', 'y', 'z'], b: ['y', 'z'], c: ['z'] })).toEqual({
      a: { rss: 12, pss: 7, uss: 4 },
      b: { rss: 8, pss: 3, uss: 0 },
      c: { rss: 4, pss: 1, uss: 0 },
    });
  });
  it('refuses malformed lists', () => {
    expect(() => usage({ a: ['x', 'x'] })).toThrow(/page x twice/);
    expect(() => usage({ a: [''] })).toThrow(RangeError);
    expect(() => usage({ a: 'x' } as unknown as Mappings)).toThrow(TypeError);
  });
});

group('the rss.c recording', () => {
  // The lesson says the kernel's RSS and PSS for both mappings equal the
  // model's, and that P4's copied pages are its private ones.
  const model = recordedMappings();
  it('matches the model for every process and mapping', () => {
    expect(rss.records).toHaveLength(8);
    for (const r of rss.records) {
      const u = usage(model[r.mapping as 'file' | 'anon'])[r.process]!;
      expect({ rss: r.rss, pss: r.pss }).toEqual({ rss: u.rss, pss: u.pss });
      expect(r.privateClean + r.privateDirty).toBe(u.uss);
    }
  });
  it('recorded where it ran', () => {
    expect(rss.environment).toContain('not the owner');
  });
});

group('the cache.c recording', () => {
  // The lesson says: reading the 64 MiB file raised Cached by about 64 MiB
  // and lowered MemFree by about as much, MemAvailable hardly moved, and
  // dropping the file returned Cached to where it was.
  const file = 64 * 1024;
  const rounds = [...new Set(cache.records.map((r) => r.round))];
  const at = (round: number, moment: string) =>
    cache.records.find((r) => r.round === round && r.moment === moment)!;
  it('moved the file from free memory into the cache and back', () => {
    expect(rounds.length).toBe(5);
    for (const round of rounds) {
      const before = at(round, 'before');
      const read = at(round, 'read');
      const dropped = at(round, 'dropped');
      expect((read.cached - before.cached) / file).toBeGreaterThan(0.9);
      expect((read.cached - before.cached) / file).toBeLessThan(1.1);
      expect((before.memFree - read.memFree) / file).toBeGreaterThan(0.9);
      expect((before.memFree - read.memFree) / file).toBeLessThan(1.1);
      expect(Math.abs(read.memAvailable - before.memAvailable)).toBeLessThan(
        file * 0.05,
      );
      expect(Math.abs(dropped.cached - before.cached)).toBeLessThan(
        file * 0.05,
      );
    }
  });
});

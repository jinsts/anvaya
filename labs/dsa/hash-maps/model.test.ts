import { describe, expect, it } from 'vitest';
import { frequencies, hashMapsExample } from './example';
import {
  LESSON_BUCKETS,
  LESSON_WORDS,
  NEXT_WORD,
  bucketOf,
  buildTable,
  chainedBuckets,
  emptyTable,
  hashString,
  insertKey,
  lookup,
} from './model';

describe('string hash', () => {
  it('computes h = 31·h + code unit in 32 unsigned bits', () => {
    // Values checked independently with a Python implementation.
    expect(hashString('')).toBe(0);
    expect(hashString('a')).toBe(97);
    expect(hashString('map')).toBe(107868);
    expect(hashString('set')).toBe(113762);
    expect(hashString('list')).toBe(3322014);
    expect(hashString('array')).toBe(93090393);
    expect(hashString('key')).toBe(106079);
    // Wraps past 2^32 instead of growing: 'search' overflows 32 bits.
    expect(hashString('search')).toBe(3388630440);
  });
  it('maps a hash to a bucket by its remainder', () => {
    expect(bucketOf(113762, 4)).toBe(2);
    expect(bucketOf(3322014, 4)).toBe(2);
    expect(bucketOf(3322014, 8)).toBe(6);
  });
});

describe('the lesson table', () => {
  const before = buildTable(LESSON_WORDS, LESSON_BUCKETS, hashString);
  it('puts set and list in the same bucket of four: a collision', () => {
    expect(before.buckets).toEqual([['map'], ['array'], ['set', 'list'], []]);
    expect(before.size).toBe(4);
  });
  it('compares keys along the chain on hits and misses', () => {
    expect(lookup(before, 'set', hashString)).toEqual({
      found: true,
      bucket: 2,
      comparisons: 1,
    });
    expect(lookup(before, 'list', hashString)).toEqual({
      found: true,
      bucket: 2,
      comparisons: 2,
    });
    // 'tree' is absent but hashes to bucket 2: both keys there are compared.
    expect(lookup(before, 'tree', hashString)).toEqual({
      found: false,
      bucket: 2,
      comparisons: 2,
    });
    expect(lookup(before, 'key', hashString)).toEqual({
      found: false,
      bucket: 3,
      comparisons: 0,
    });
  });
  it('doubles to eight buckets on the fifth key and splits the collision', () => {
    const after = insertKey(before, NEXT_WORD, hashString);
    expect(after.buckets).toEqual([
      [],
      ['array'],
      ['set'],
      [],
      ['map'],
      [],
      ['list'],
      ['key'],
    ]);
    expect(after.resizes).toBe(1);
    expect(before.buckets).toHaveLength(4); // insertKey returns a new table
  });
  it('keeps one entry per key: an equal key is not added again', () => {
    expect(insertKey(before, 'map', hashString)).toBe(before);
  });
});

describe('chaining under a bad hash', () => {
  it('puts every key in one chain when all hashes collide, so lookups scan n keys', () => {
    const keys = Array.from({ length: 6 }, (_, i) => 8 * i);
    const table = buildTable(keys, 8, (k: number) => k);
    expect(table.buckets[0]).toEqual(keys);
    expect(lookup(table, 40, (k: number) => k).comparisons).toBe(6);
  });
});

describe('setup is validated', () => {
  it('refuses bad bucket counts and load factors', () => {
    expect(() => emptyTable(0)).toThrow(RangeError);
    expect(() => emptyTable(2.5)).toThrow(RangeError);
    expect(() => emptyTable(4, 0)).toThrow(RangeError);
    expect(() => emptyTable(4, Number.NaN)).toThrow(RangeError);
  });
});

describe('Map example', () => {
  it('counts repeated keys and preserves first-key insertion order', () => {
    expect([...frequencies(['array', 'map', 'array'])]).toEqual([
      ['array', 2],
      ['map', 1],
    ]);
  });
  it('handles empty input and prototype-like string keys', () => {
    expect([...frequencies([])]).toEqual([]);
    expect(frequencies(['__proto__', '__proto__']).get('__proto__')).toBe(2);
  });
});

describe('verified lesson output', () => {
  it('prints exactly what the lesson shows', () => {
    expect(hashMapsExample()).toBe(
      'hash(set) = 113762, bucket 2 of 4\n4 buckets: 0: [map]  1: [array]  2: [set, list]  3: []\nlookup set: 1 comparison\nafter adding key: 0: []  1: [array]  2: [set]  3: []  4: [map]  5: []  6: [list]  7: [key]\ncounts: array 2, map 1',
    );
  });
});

describe('practice reveals', () => {
  it('card 01: [3, 11, 6] in four buckets collides in bucket 3 without a resize', () => {
    expect(chainedBuckets([3, 11, 6], 4, 1)).toEqual({
      buckets: [[], [], [6], [3, 11]],
      resizes: 0,
    });
  });
  it('the prediction: tree hashes to 3568542, bucket 2 of 4', () => {
    expect(hashString('tree')).toBe(3568542);
    expect(bucketOf(hashString('tree'), 4)).toBe(2);
  });
  it('README example: [2, 6, 7] in four buckets', () => {
    expect(chainedBuckets([2, 6, 7], 4, 1)).toEqual({
      buckets: [[], [], [2, 6], [7]],
      resizes: 0,
    });
  });
});

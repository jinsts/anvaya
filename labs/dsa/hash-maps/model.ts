// A textbook hash table with chaining (TypeScript 6 / Node 24). It teaches the
// mechanism; it is not how any JavaScript engine implements Map.

/** Polynomial string hash: h = 31·h + code unit, kept to 32 unsigned bits. */
export function hashString(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (Math.imul(h, 31) + key.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** The bucket a hash falls in: the remainder after dividing by the count. */
export function bucketOf(hash: number, bucketCount: number): number {
  return hash % bucketCount;
}

export interface Table<K> {
  buckets: K[][];
  size: number;
  resizes: number;
}

function checkSetup(bucketCount: number, maxLoad: number) {
  if (!Number.isInteger(bucketCount) || bucketCount < 1)
    throw new RangeError('Bucket count must be a positive integer');
  if (!Number.isFinite(maxLoad) || maxLoad <= 0)
    throw new RangeError('Maximum load factor must be a positive number');
}

export function emptyTable<K>(bucketCount: number, maxLoad = 1): Table<K> {
  checkSetup(bucketCount, maxLoad);
  return {
    buckets: Array.from({ length: bucketCount }, () => []),
    size: 0,
    resizes: 0,
  };
}

/**
 * Insert a key unless an equal key is already present. Before adding a new
 * key, a table whose load would exceed maxLoad doubles its bucket array and
 * reinserts every key, visiting old buckets in index order and each chain from
 * its start. New keys go at the end of their chain. Returns a new table.
 */
export function insertKey<K>(
  table: Table<K>,
  key: K,
  hash: (key: K) => number,
  maxLoad = 1,
): Table<K> {
  checkSetup(table.buckets.length, maxLoad);
  if (lookup(table, key, hash).found) return table;
  let buckets = table.buckets.map((chain) => [...chain]);
  let resizes = table.resizes;
  if (table.size + 1 > maxLoad * buckets.length) {
    const grown: K[][] = Array.from({ length: buckets.length * 2 }, () => []);
    for (const chain of buckets)
      for (const old of chain)
        grown[bucketOf(hash(old), grown.length)]!.push(old);
    buckets = grown;
    resizes++;
  }
  buckets[bucketOf(hash(key), buckets.length)]!.push(key);
  return { buckets, size: table.size + 1, resizes };
}

export function buildTable<K>(
  keys: readonly K[],
  bucketCount: number,
  hash: (key: K) => number,
  maxLoad = 1,
): Table<K> {
  let table = emptyTable<K>(bucketCount, maxLoad);
  for (const key of keys) table = insertKey(table, key, hash, maxLoad);
  return table;
}

export interface Lookup {
  found: boolean;
  bucket: number;
  /** Equality checks made while walking the chain. */
  comparisons: number;
}

/** Find a key: hash to one bucket, then compare keys along its chain. */
export function lookup<K>(
  table: Table<K>,
  key: K,
  hash: (key: K) => number,
): Lookup {
  const bucket = bucketOf(hash(key), table.buckets.length);
  let comparisons = 0;
  for (const candidate of table.buckets[bucket]!) {
    comparisons++;
    if (Object.is(candidate, key)) return { found: true, bucket, comparisons };
  }
  return { found: false, bucket, comparisons };
}

/**
 * The attempt lab's reference: keys are non-negative integers that are their
 * own hash codes, so key k lands in bucket k mod m.
 */
export function chainedBuckets(
  keys: readonly number[],
  bucketCount: number,
  maxLoad: number,
): { buckets: number[][]; resizes: number } {
  checkSetup(bucketCount, maxLoad);
  for (const key of keys)
    if (!Number.isSafeInteger(key) || key < 0)
      throw new RangeError('Keys must be non-negative integers');
  const table = buildTable(keys, bucketCount, (k: number) => k, maxLoad);
  return { buckets: table.buckets, resizes: table.resizes };
}

/** The lesson's running example: word keys inserted in this order. */
export const LESSON_WORDS = ['array', 'map', 'set', 'list'] as const;
export const NEXT_WORD = 'key';
export const LESSON_BUCKETS = 4;

import {
  LESSON_BUCKETS,
  LESSON_WORDS,
  NEXT_WORD,
  buildTable,
  hashString,
  insertKey,
  lookup,
} from './model';

// TypeScript 6 / Node 24. Keys here are short strings, counts are numbers.
export function frequencies(words: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}

const show = (buckets: string[][]) =>
  buckets.map((chain, i) => `${i}: [${chain.join(', ')}]`).join('  ');

// The lesson's table: four words in four buckets, then a fifth that grows it.
export function hashMapsExample(): string {
  const before = buildTable(LESSON_WORDS, LESSON_BUCKETS, hashString);
  const set = lookup(before, 'set', hashString);
  const after = insertKey(before, NEXT_WORD, hashString);
  const counts = frequencies(['array', 'map', 'array']);
  return [
    `hash(set) = ${hashString('set')}, bucket ${set.bucket} of ${before.buckets.length}`,
    `4 buckets: ${show(before.buckets)}`,
    `lookup set: ${set.comparisons} comparison`,
    `after adding ${NEXT_WORD}: ${show(after.buckets)}`,
    `counts: ${[...counts].map(([word, n]) => `${word} ${n}`).join(', ')}`,
  ].join('\n');
}

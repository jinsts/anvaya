// The lesson's animated scene: four words go into four buckets, then two
// lookups. Hashes, buckets, chains and comparisons are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  LESSON_BUCKETS,
  LESSON_WORDS,
  bucketOf,
  buildTable,
  hashString,
  lookup,
} from './model';

export const ABSENT = 'tree';
/** One platform per bucket, apart so that long words on neighbours fit. */
export const bucketDecks = (
  prefix: string,
  count: number,
  y: number,
  label: string,
  tone: Deck['tone'],
): Deck[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${prefix} ${i}`,
    x: i * 1.5,
    y,
    cols: 1,
    names: [String(i)],
    // The first platform names the row.
    label: i ? undefined : label,
    tone,
  }));
const decks: Deck[] = [
  { id: 'hand', x: 0.6, y: -2.6, cols: 1, label: 'Key', tone: 'amber' },
  ...bucketDecks('bucket', LESSON_BUCKETS, 2.6, 'Buckets', 'blue'),
];

/** `added` words are in the table; `word` is in hand, on its `check`-th comparison. */
function frame(
  chapter: number,
  added: number,
  word: string | undefined,
  check: number | null,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const table = buildTable(
    LESSON_WORDS.slice(0, added),
    LESSON_BUCKETS,
    hashString,
  );
  const bucket = word ? bucketOf(hashString(word), LESSON_BUCKETS) : null;
  const compared =
    check && bucket !== null ? table.buckets[bucket]![check - 1]! : null;
  const found = compared !== null && compared === word;
  const last = check === null ? LESSON_WORDS[added - 1] : null;
  const blocks: Block[] = table.buckets.flatMap((chain, bucket) =>
    chain.map((key, z): Block => ({
      id: key,
      deck: `bucket ${bucket}`,
      col: 0,
      z,
      label: key,
      tone: key === compared && found ? 'green' : 'blue',
      state: key === compared || key === last ? 'active' : undefined,
    })),
  );
  if (word)
    blocks.push({
      // A word being added keeps its id, so it hops into its bucket.
      id: check === null ? word : `lookup ${word}`,
      deck: 'hand',
      col: 0,
      label: word,
      tone: 'amber',
    });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    links: compared
      ? [
          {
            id: 'compare',
            from: `lookup ${word}`,
            to: compared,
            label: found ? 'equal' : 'not equal',
          },
        ]
      : [],
    tags:
      bucket === null
        ? []
        : [{ id: 'here', deck: `bucket ${bucket}`, col: 0, label: 'here' }],
    stats: {
      hash: word ? hashString(word) : '–',
      [`mod ${LESSON_BUCKETS}`]: bucket ?? '–',
      comparisons: check ?? '–',
    },
  };
}
const [array, map, set, list] = LESSON_WORDS;
export const lookups = [list, ABSENT].map((word) =>
  lookup(
    buildTable(LESSON_WORDS, LESSON_BUCKETS, hashString),
    word,
    hashString,
  ),
);

export const scene: Scene = {
  title: 'The key says where to look',
  note: 'The tested model, with the lesson’s hash and four buckets. A chain is drawn as a tower, its first key at the bottom.',
  chapters: ['Add', 'Look up', 'Look up a missing key'],
  frames: [
    frame(
      0,
      0,
      array,
      null,
      'The word array becomes a number, its hash. The remainder after dividing by four names a bucket: 1.',
    ),
    frame(0, 1, map, null, 'It goes there. The next word, map, leaves 0.'),
    frame(0, 2, set, null, 'And set leaves 2.'),
    frame(
      0,
      3,
      list,
      null,
      'The hash of list is a different number, but it also leaves 2.',
      {
        question: 'Bucket 2 already holds set. What happens to list?',
        options: [
          'It joins set in bucket 2',
          'It goes to the empty bucket 3',
          'It replaces set',
        ],
        answer: 'It joins set in bucket 2',
        why: 'Two keys in one bucket are a collision. That is normal, and both are kept.',
      },
    ),
    frame(
      0,
      4,
      undefined,
      null,
      'Both now sit in bucket 2, in one chain. Bucket 3 stays empty.',
    ),
    frame(
      1,
      4,
      list,
      0,
      'Now look up list. Its hash leads straight to bucket 2. The others are never opened.',
      {
        question: 'How many keys is list compared with?',
        options: ['One', 'Two', 'Four'],
        answer: 'Two',
        why: 'First set, which came first in the chain, and then list itself.',
      },
    ),
    frame(1, 4, list, 1, 'The first key in the chain is set. Not equal.'),
    frame(
      1,
      4,
      list,
      2,
      'The next one is equal. Found, after two comparisons.',
    ),
    frame(
      2,
      4,
      ABSENT,
      0,
      'The word tree was never added, but its hash leaves 2 as well.',
      {
        question: 'What does the lookup report?',
        options: ['The entry for set', 'That tree is absent', 'Two entries'],
        answer: 'That tree is absent',
        why: 'The right bucket proves nothing. Only an equal key counts.',
      },
    ),
    frame(2, 4, ABSENT, 1, 'It is not equal to set.'),
    frame(
      2,
      4,
      ABSENT,
      2,
      'Nor to list, and the chain ends there. So tree is absent, and only one bucket was searched.',
    ),
  ],
};

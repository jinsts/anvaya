// The lesson's second scene: a fifth word doubles the table. The old and new
// chains are the tested model's; keys move in the order it visits them.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import {
  LESSON_BUCKETS,
  LESSON_WORDS,
  NEXT_WORD,
  bucketOf,
  buildTable,
  hashString,
  insertKey,
} from './model';
import { bucketDecks } from './scene';

export const before = buildTable(LESSON_WORDS, LESSON_BUCKETS, hashString);
export const after = insertKey(before, NEXT_WORD, hashString);
const NEW = after.buckets.length;
/** Old buckets in index order, each chain from its start. */
export const visits = [...before.buckets.flat(), NEXT_WORD];

/** `moved` keys are in the new table, or null before it exists. */
function frame(
  chapter: number,
  moved: number | null,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const grown = moved !== null;
  const done = visits.slice(0, moved ?? 0);
  const old = moved === null || moved < before.size;
  const place = (
    buckets: string[][],
    deck: string,
    keep: (word: string) => boolean,
  ): Block[] =>
    buckets.flatMap((chain, bucket) =>
      chain.filter(keep).map((word, z) => ({
        id: word,
        deck: `${deck} bucket ${bucket}`,
        col: 0,
        z,
        label: word,
        tone: deck === 'new' ? ('teal' as const) : ('blue' as const),
        state: word === done.at(-1) ? ('active' as const) : undefined,
      })),
    );
  const word = grown && moved > 0 ? done.at(-1)! : null;
  return {
    chapter,
    text,
    ask,
    decks: [
      ...(done.includes(NEXT_WORD)
        ? []
        : [
            {
              id: 'hand',
              x: LESSON_BUCKETS * 1.5 + 1,
              y: 0,
              cols: 1,
              label: 'Key',
              tone: 'amber' as const,
            },
          ]),
      ...(old
        ? bucketDecks('old bucket', LESSON_BUCKETS, 0, 'Old buckets', 'blue')
        : []),
      ...(grown
        ? bucketDecks('new bucket', NEW, 4, 'New buckets', 'teal')
        : []),
    ],
    blocks: [
      ...(done.includes(NEXT_WORD)
        ? []
        : [
            {
              id: NEXT_WORD,
              deck: 'hand',
              col: 0,
              label: NEXT_WORD,
              tone: 'amber' as const,
            },
          ]),
      ...(old ? place(before.buckets, 'old', (w) => !done.includes(w)) : []),
      ...(grown ? place(after.buckets, 'new', (w) => done.includes(w)) : []),
    ],
    stats: {
      hash: word ? hashString(word) : '–',
      [`mod ${LESSON_BUCKETS}`]: word
        ? bucketOf(hashString(word), LESSON_BUCKETS)
        : '–',
      [`mod ${NEW}`]: word ? bucketOf(hashString(word), NEW) : '–',
    },
  };
}

export const scene: Scene = {
  title: 'A fifth key doubles the table',
  note: 'The tested model: it doubles before the load factor would pass 1, then places every key again by its hash mod the new size.',
  chapters: ['Full', 'Place every key again', 'Add the fifth'],
  frames: [
    frame(
      0,
      null,
      'Four keys in four buckets: the load factor is 1. The word key would push it above.',
    ),
    frame(
      0,
      0,
      'So the table first gets eight buckets. Every hash stays the same, but the divisor is now eight.',
      {
        question: 'Today set and list share a bucket. Will they still?',
        options: [
          'Yes, in bucket 2',
          'Yes, in another bucket',
          'No, they split',
        ],
        answer: 'No, they split',
        why: 'Both left 2 after dividing by four. After dividing by eight, that becomes either 2 or 6.',
      },
    ),
    frame(1, 1, 'First map. It moves from bucket 0 to 4.'),
    frame(1, 2, 'Next array, which stays in 1.'),
    frame(1, 3, 'Then set. It stays in 2.'),
    frame(
      1,
      4,
      'And list lands in 6. The collision is gone, and so is the old table.',
    ),
    frame(
      2,
      5,
      'Now key goes in, to bucket 7. Five keys, eight buckets, and no chain longer than one.',
    ),
  ],
};

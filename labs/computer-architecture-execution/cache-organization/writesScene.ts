// A second scene: four stores to one counter under write-through and
// write-back. Dirty bits, evictions and next-level writes are the simulator's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { read, simulateCache, write, type WritePolicy } from './example';

export const STORES = 4;
export const ACCESSES = [
  read(0),
  ...Array.from({ length: STORES }, () => write(0)),
  read(64),
  read(128),
];
const decks: Deck[] = [
  {
    id: 'cache',
    x: 0,
    y: 0,
    cols: 2,
    label: 'Cache set, two ways',
    tone: 'teal',
  },
  {
    id: 'next',
    x: 0,
    y: 3,
    cols: STORES,
    label: 'Writes sent to the next level',
    tone: 'blue',
  },
];

function policy(chapter: number, name: WritePolicy) {
  const steps = simulateCache(ACCESSES, {
    lineBytes: 16,
    sets: 2,
    ways: 2,
    write: name,
  });
  return (done: number, text: string, ask?: Frame['ask']): Frame => {
    const now = steps[done - 1]!;
    const blocks: Block[] = now.lines[0]!.flatMap((line, way) =>
      line
        ? [
            {
              id: `line ${chapter} ${line.block}`,
              deck: 'cache',
              col: way,
              label: `B${line.block}`,
              tone: line.dirty ? ('amber' as const) : ('teal' as const),
              state: way === now.way ? ('active' as const) : undefined,
            },
          ]
        : [],
    );
    let sent = 0;
    steps.slice(0, done).forEach((step, i) => {
      for (let k = 0; k < step.nextLevelWrites; k++)
        blocks.push({
          // A written-back line is the cached piece itself, moving down.
          id: step.evicted?.dirty
            ? `line ${chapter} ${step.evicted.block}`
            : `store ${chapter} ${i}`,
          deck: 'next',
          col: sent++,
          label: step.evicted?.dirty ? `B${step.evicted.block}` : 'st',
          tone: step.evicted?.dirty ? 'amber' : 'rose',
          state: i === done - 1 ? 'active' : undefined,
        });
    });
    return {
      chapter,
      text,
      decks,
      blocks,
      stats: {
        stores: ACCESSES.slice(0, done).filter((a) => a.kind === 'write')
          .length,
        'next-level writes': sent,
      },
      ask,
    };
  };
}
const through = policy(0, 'write-through');
const back = policy(1, 'write-back');
const all = ACCESSES.length;
const sentBack = simulateCache(ACCESSES, {
  lineBytes: 16,
  sets: 2,
  ways: 2,
}).reduce((n, s) => n + s.nextLevelWrites, 0);

export const writesScene: Scene = {
  title: 'Where does a store go?',
  note: 'The tested cache model with one 16-byte line per cube. “st” is one store sent on; an amber line is dirty.',
  chapters: ['Write-through', 'Write-back'],
  frames: [
    through(
      1,
      'A program increments a counter in block 0. First, the block is loaded into the cache.',
    ),
    through(
      2,
      'Write-through: the store updates the line, and is also sent to the next level.',
    ),
    through(3, 'So does the next one, to the very same counter.'),
    through(
      1 + STORES,
      `${STORES} stores, ${STORES} writes sent. The next level is always up to date.`,
    ),
    through(
      all,
      'Two other blocks arrive, and block 0 is evicted. Nothing more to write: every store is already below.',
    ),
    back(1, 'The same program with a write-back cache.'),
    back(
      2,
      'The store updates only the line and marks it dirty. The next level now holds an old value.',
    ),
    back(
      1 + STORES,
      'All the other stores hit the same dirty line. Still nothing has been sent.',
      {
        question: `Block 0 is about to be evicted. How many writes will ${STORES} stores have cost?`,
        options: ['None', '1', String(STORES)],
        answer: String(sentBack),
        why: 'The line holds the result of all of them, so writing it once is enough.',
      },
    ),
    back(
      all - 1,
      'Block 4 takes the free way. Block 0 is still cached, and still dirty.',
    ),
    back(
      all,
      'Block 8 needs its place, so the dirty line goes down now, whole. Until this moment the cache held the only current copy.',
    ),
  ],
};

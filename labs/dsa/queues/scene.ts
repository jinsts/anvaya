// The lesson's animated scene: a queue goes once round a four-cell ring. Every
// step is a step of the tested model's run.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import {
  LESSON_CAPACITY,
  LESSON_OPS,
  createRing,
  runQueue,
  type QueueOp,
} from './model';

/** The lesson's operations up to the full ring; growth has its own scene. */
export const OPS: readonly QueueOp[] = LESSON_OPS.slice(0, 8);
export const run = runQueue(OPS, LESSON_CAPACITY);
const OUT = run.dequeued.length;

function frame(
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const step = run.steps[k - 1];
  const ring = step?.ring ?? createRing(LESSON_CAPACITY);
  const gone = run.steps
    .slice(0, k)
    .filter((s) => s.op === 'dequeue')
    .map((s) => s.value);
  return {
    chapter,
    text,
    ask,
    decks: [
      {
        id: 'ring',
        x: 0,
        y: 0,
        cols: LESSON_CAPACITY,
        names: ring.buffer.map((_, i) => String(i)),
        label: 'Ring',
        tone: 'blue',
      },
      { id: 'out', x: 0.8, y: 4, cols: OUT, label: 'Dequeued', tone: 'green' },
    ],
    blocks: [
      ...ring.buffer.flatMap((value, col): Block[] =>
        value === null
          ? []
          : [
              {
                id: `value ${value}`,
                deck: 'ring',
                col,
                label: String(value),
                tone: 'blue',
                state: value === step?.value ? 'active' : undefined,
              },
            ],
      ),
      ...gone.map((value, col): Block => ({
        id: `value ${value}`,
        deck: 'out',
        col,
        label: String(value),
        tone: 'green',
        state: value === step?.value ? 'active' : undefined,
      })),
    ],
    tags: [{ id: 'head', deck: 'ring', col: ring.head, label: 'head' }],
    stats: { head: ring.head, size: ring.size },
  };
}

export const scene: Scene = {
  title: 'Once around the ring',
  note: 'The tested model of a queue in four cells. After cell 3 the count goes on at cell 0.',
  chapters: ['Fill', 'Take from the front', 'Wrap around'],
  frames: [
    frame(
      0,
      0,
      'An empty ring of four cells. The queue keeps two numbers: the head cell and the size.',
    ),
    frame(0, 1, '12 goes into the head cell.'),
    frame(0, 2, '24 goes one cell past the last value. The head stays.'),
    frame(0, 3, 'And 36 after that.', {
      question: 'Now dequeue. What happens to 24 and 36?',
      options: ['They shift one cell left', 'They stay where they are'],
      answer: 'They stay where they are',
      why: 'Only the head moves, to the cell of the next value.',
    }),
    frame(
      1,
      4,
      '12, the oldest, leaves. The head moves to cell 1, and nothing shifts.',
    ),
    frame(1, 5, '24 leaves too. The two cells behind the head are free.'),
    frame(1, 6, '48 goes into cell 3, the last one.', {
      question: '60 arrives. Where does it go?',
      options: ['Into cell 0', 'Into cell 1', 'The ring must grow'],
      answer: 'Into cell 0',
      why: 'Head 2 plus size 2 is 4, and 4 mod 4 is 0.',
    }),
    frame(
      2,
      7,
      '60 goes into cell 0, where 12 used to be. It stands left of 36, but it will leave last.',
    ),
    frame(
      2,
      8,
      '72 takes cell 1. Now the ring is full, and the next free cell would be the head itself.',
    ),
  ],
};

// The lesson's second scene: growing a full ring that has wrapped, copied cell
// by cell and then front first. Both results are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  LESSON_CAPACITY,
  LESSON_OPS,
  cellOf,
  contents,
  enqueue,
  growInIndexOrder,
  runQueue,
  type Ring,
} from './model';

export const full = runQueue(LESSON_OPS.slice(0, 8), LESSON_CAPACITY).ring;
export const wrong = growInIndexOrder(full);
export const NEXT = LESSON_OPS[8] as number;
export const right = enqueue(full, NEXT).ring;
/** Values in the order the queue gives them back. */
export const order = contents(full) as number[];

function frame(
  chapter: number,
  text: string,
  options: {
    /** The new ring and how many of its values are copied so far. */
    next?: Ring;
    copied?: number;
    added?: boolean;
    reading?: boolean;
    ask?: Frame['ask'];
  } = {},
): Frame {
  const { next, copied = 0, added, reading, ask } = options;
  const old = !added && !reading;
  const deck = (id: string, ring: Ring, y: number, tone: Deck['tone']) => ({
    id,
    x: 0,
    y,
    cols: ring.buffer.length,
    names: ring.buffer.map((_, i) => String(i)),
    label: id === 'old' ? 'Full ring' : 'New ring',
    tone,
  });
  const tone = next === wrong ? 'rose' : 'teal';
  const shown = [...order.slice(0, copied), ...(added ? [NEXT] : [])];
  // Read positions: what the queue takes to be its values, front to back.
  const reads = next
    ? Array.from({ length: next.size }, (_, k) => cellOf(next, k))
    : [];
  const blocks: Block[] = [];
  if (old)
    full.buffer.forEach((value, col) =>
      blocks.push({
        id: `old ${value}`,
        deck: 'old',
        col,
        label: String(value),
        tone: 'blue',
        state: chapter === 1 && value === shown.at(-1) ? 'active' : undefined,
      }),
    );
  next?.buffer.forEach((value, col) => {
    if (value === null || !shown.includes(value)) return;
    blocks.push({
      id: `${tone} ${value}`,
      deck: 'new',
      col,
      label: String(value),
      tone,
      state: reading
        ? reads.includes(col)
          ? 'active'
          : 'muted'
        : value === shown.at(-1) || (next === wrong && old)
          ? 'active'
          : undefined,
    });
  });
  return {
    chapter,
    text,
    ask,
    decks: [
      ...(old ? [deck('old', full, 0, 'blue')] : []),
      ...(next ? [deck('new', next, 3.6, tone)] : []),
    ],
    blocks,
    tags: [
      ...(old
        ? [{ id: 'old head', deck: 'old', col: full.head, label: 'head' }]
        : []),
      ...(next
        ? [{ id: 'head', deck: 'new', col: next.head, label: 'head' }]
        : []),
      ...(reading
        ? [
            {
              id: 'empty',
              deck: 'new',
              col: reads.find((c) => next!.buffer[c] === null)!,
              label: 'empty',
            },
          ]
        : []),
    ],
    stats: {
      capacity: (next ?? full).buffer.length,
      size: added ? next!.size : full.size,
      copies: copied,
    },
  };
}

export const scene: Scene = {
  title: 'Grow a ring that has wrapped',
  note: 'The tested model. The first growth is the mistake; the second is what the model’s enqueue does.',
  chapters: ['Copy cell by cell', 'Copy front first'],
  frames: [
    frame(
      0,
      'The ring is full, and 84 is waiting. In queue order the values are 36, 48, 60, 72.',
    ),
    frame(
      0,
      'Suppose every value is copied to the same cell of a ring twice as large, and the head stays at 2.',
      {
        next: wrong,
        copied: full.size,
        ask: {
          question: 'After 36 and 48, what does the queue give back next?',
          options: ['60', '72', 'An empty cell'],
          answer: 'An empty cell',
          why: 'After cell 3 the larger ring goes on to cell 4, not back to 0.',
        },
      },
    ),
    frame(
      0,
      'It reads on into cells 4 and 5, which are empty. 60 and 72 are in the ring, but the queue has lost them.',
      { next: wrong, copied: full.size, reading: true },
    ),
    frame(
      1,
      'Again, this time in queue order. The front value, 36, goes to cell 0, and the head with it.',
      { next: right, copied: 1 },
    ),
    frame(1, '48 follows.', { next: right, copied: 2 }),
    frame(
      1,
      'Then 60, from cell 0 of the old ring. The copy wraps, so the new ring does not have to.',
      { next: right, copied: 3 },
    ),
    frame(1, 'And 72. All four are in a row.', { next: right, copied: 4 }),
    frame(
      1,
      'Now 84 fits in cell 4. Four copies for this one enqueue, and three cells are still free.',
      { next: right, copied: 4, added: true },
    ),
  ],
};

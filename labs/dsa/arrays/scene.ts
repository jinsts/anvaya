// The lesson's animated scene: 30 goes into a full buffer and 36 comes out.
// Every step is a frame of the explorer's tested plan.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { INITIAL_VALUES, createModel, planOperation } from './model';

const VALUE = 30;
const AT = 2;
const start = createModel();
export const insertion = planOperation(start, 'insert', AT, VALUE);
const REMOVE_AT = insertion.result.values.indexOf(36);
export const removal = planOperation(insertion.result, 'remove', REMOVE_AT);

const count = (k: number, word: string) =>
  insertion.frames.slice(0, k + 1).filter((f) => f.message.startsWith(word))
    .length;

/** Step `k` of the insertion, or of the removal after it. */
function frame(
  chapter: number,
  phase: 'insert' | 'remove',
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const plan = phase === 'insert' ? insertion : removal;
  const step = plan.frames[k]!;
  const last = insertion.frames.length - 1;
  const copying = phase === 'insert' && k <= INITIAL_VALUES.length + 1;
  const grown = step.capacity > start.capacity;
  const decks: Deck[] = [];
  const cells = (capacity: number) =>
    Array.from({ length: capacity }, (_, i) => String(i));
  if (copying)
    decks.push({
      id: 'old',
      x: 0,
      y: 0,
      cols: start.capacity,
      names: cells(start.capacity),
      label: grown ? 'Old buffer' : `Buffer, capacity ${start.capacity}`,
      tone: 'blue',
    });
  if (grown)
    decks.push({
      id: 'new',
      x: 0,
      y: 3,
      cols: step.capacity,
      names: cells(step.capacity),
      label: `Buffer, capacity ${step.capacity}`,
      tone: 'teal',
    });
  const blocks: Block[] = [];
  if (copying)
    start.values.forEach((value, col) =>
      blocks.push({
        id: `old ${value}`,
        deck: 'old',
        col,
        label: String(value),
        tone: 'blue',
      }),
    );
  if (grown)
    step.slots.forEach((value, col) => {
      if (value === null) return;
      blocks.push({
        id: `value ${value}`,
        deck: 'new',
        col,
        label: String(value),
        tone: value === VALUE ? 'amber' : 'teal',
        state: step.active.includes(col) ? 'active' : undefined,
      });
    });
  const done = phase === 'remove' ? last : k;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      length: step.length,
      capacity: step.capacity,
      copies: count(done, 'Copy'),
      shifts:
        count(done, 'Shift') +
        (phase === 'remove'
          ? removal.frames
              .slice(0, k + 1)
              .filter((f) => f.message.startsWith('Shift')).length
          : 0),
    },
  };
}

export const scene: Scene = {
  title: 'One value in, one value out',
  note: 'The tested model of a dense dynamic array that doubles when full and keeps its capacity on removal. JavaScript engines choose their own storage.',
  chapters: ['Grow', 'Shift and insert', 'Remove'],
  frames: [
    frame(
      0,
      'insert',
      0,
      '30 should go in at index 2, but all four cells are taken.',
      {
        question:
          'How many times is a value copied or shifted before 30 can go in?',
        options: ['Two', 'Four', 'Six'],
        answer: 'Six',
        why: 'Growing copies all four values. Then 48 and 36 each shift one place.',
      },
    ),
    frame(
      0,
      'insert',
      1,
      'The array allocates a new buffer with twice the cells. The old one stays until everything is copied.',
    ),
    frame(0, 'insert', 2, '12 is copied to the same index in the new buffer.'),
    frame(0, 'insert', 3, 'Then 24.'),
    frame(0, 'insert', 4, 'Then 36.'),
    frame(
      0,
      'insert',
      5,
      'Then 48. Four copies, and nothing has been inserted yet.',
      {
        question: 'Index 2 must be free. Which value moves first?',
        options: ['36', '48'],
        answer: '48',
        why: 'If 36 moved first, it would overwrite 48 before 48 had been read.',
      },
    ),
    frame(
      1,
      'insert',
      6,
      'The old buffer is gone. 48 shifts right, from index 3 to 4.',
    ),
    frame(1, 'insert', 7, '36 follows, from 2 to 3. Now there is a gap.'),
    frame(
      1,
      'insert',
      8,
      '30 goes into index 2. 12 and 24 come before it, so they never shifted.',
    ),
    frame(
      2,
      'remove',
      1,
      '36 is removed from index 3. A packed array cannot keep the hole.',
    ),
    frame(2, 'remove', 2, '48 shifts back to the left and fills it.'),
    frame(
      2,
      'remove',
      3,
      'The length is four again. The capacity stays 8, so the next append finds a free cell.',
    ),
  ],
};

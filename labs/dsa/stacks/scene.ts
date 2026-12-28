// The lesson's animated scene: pushes and a pop at the end of a buffer, then a
// push that finds it full. Every step is a step of the tested model's run.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { LESSON_CAPACITY, LESSON_OPS, runStack } from './model';

export const run = runStack(LESSON_OPS, LESSON_CAPACITY);

function frame(
  chapter: number,
  k: number,
  text: string,
  options: { growing?: boolean; ask?: Frame['ask'] } = {},
): Frame {
  const step = run.steps[k - 1];
  const { growing } = options;
  const next = run.steps[k];
  const buffer = step?.buffer ?? Array<null>(LESSON_CAPACITY).fill(null);
  const size = step?.size ?? 0;
  const grown = Boolean(growing || step?.resized);
  const popped = run.steps
    .slice(0, k)
    .filter((s) => s.op === 'pop')
    .map((s) => s.value);
  const cube = (value: number, col: number, id: string): Block => ({
    id: `${id} ${value}`,
    deck: id,
    col,
    label: String(value),
    tone: id === 'new' ? 'teal' : 'blue',
    state:
      (growing && id === 'new') ||
      (!growing && value === step?.value && step.op !== 'pop')
        ? 'active'
        : undefined,
  });
  const live = buffer.slice(0, size) as number[];
  const deck = (id: string, capacity: number, y: number) => ({
    id,
    x: 0,
    y,
    cols: capacity,
    names: Array.from({ length: capacity }, (_, i) => String(i)),
    label:
      id === 'new'
        ? `Buffer, capacity ${capacity}`
        : growing
          ? 'Old buffer'
          : `Buffer, capacity ${capacity}`,
    tone: id === 'new' ? ('teal' as const) : ('blue' as const),
  });
  const newCapacity = growing ? next!.resized!.to : buffer.length;
  return {
    chapter,
    text,
    ask: options.ask,
    decks: [
      ...(!grown || growing ? [deck('old', LESSON_CAPACITY, 0)] : []),
      ...(grown ? [deck('new', newCapacity, 3)] : []),
      { id: 'popped', x: 5.6, y: 0, cols: 1, label: 'Popped', tone: 'rose' },
    ],
    blocks: [
      ...(!grown || growing ? live.map((v, i) => cube(v, i, 'old')) : []),
      ...(grown ? live.map((v, i) => cube(v, i, 'new')) : []),
      ...popped.map((value): Block => ({
        // The popped value keeps its id, so it hops out of the buffer.
        id: `old ${value}`,
        deck: 'popped',
        col: 0,
        label: String(value),
        tone: 'rose',
        state: step?.op === 'pop' ? 'active' : undefined,
      })),
    ],
    tags: size
      ? [
          {
            id: 'top',
            deck: grown ? 'new' : 'old',
            col: size - 1,
            label: 'top',
          },
        ]
      : [],
    stats: {
      size,
      capacity: newCapacity,
      copies: growing ? next!.copies : (step?.copies ?? 0),
    },
  };
}

export const scene: Scene = {
  title: 'Everything happens at the top',
  note: 'The tested model of a stack in an array that doubles when full. Copies count the values a resize moves.',
  chapters: ['Push', 'Pop and push', 'Grow'],
  frames: [
    frame(0, 0, 'An empty stack with room for four values.'),
    frame(
      0,
      1,
      '12 goes in at index 0. It is the bottom, and for now the top.',
    ),
    frame(0, 2, '24 goes on top, at index 1.'),
    frame(0, 3, 'Then 36. The next push would go to index 3.', {
      ask: {
        question: 'Pop once, then push 48. Which cell does 48 go into?',
        options: ['Cell 0', 'Cell 2', 'Cell 3'],
        answer: 'Cell 2',
        why: 'The pop takes 36 out of cell 2, so that is the first free cell again.',
      },
    }),
    frame(
      1,
      4,
      'The pop returns 36, the latest push, and clears its cell. 24 is the top again.',
    ),
    frame(1, 5, '48 goes into the same cell. 12 and 24 never moved.'),
    frame(2, 6, '60 fills the last cell.', {
      ask: {
        question: '72 is next. How many values are copied?',
        options: ['None', 'One', 'Four'],
        answer: 'Four',
        why: 'The buffer is full, so all four go into a larger one first.',
      },
    }),
    frame(
      2,
      6,
      'The stack allocates eight cells and copies all four values, in the same order.',
      { growing: true },
    ),
    frame(
      2,
      7,
      'Then 72 goes on top. The next three pushes will copy nothing.',
    ),
  ],
};

// The lesson's second scene: one signal, and another consumer that gets the
// lock first. Its endings are compared with the tested `mesa` model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';

export type Place = 'arriving' | 'lock' | 'asleep' | 'ready' | 'done';
export interface Moment {
  chapter: number;
  C1: Place;
  C2: Place;
  P: Place;
  items: number;
  text: string;
  ask?: Frame['ask'];
}
const COLUMN = { C1: 0, C2: 1, P: 2 } as const;
const shared = (chapter: number, check: string): Moment[] => [
  {
    chapter,
    C1: 'asleep',
    C2: 'arriving',
    P: 'arriving',
    items: 0,
    text:
      chapter === 0
        ? 'C1 found the queue empty and sleeps. Its code checked with an if.'
        : `The same story, but C1 waits inside a ${check} loop.`,
  },
  {
    chapter,
    C1: 'ready',
    C2: 'arriving',
    P: 'lock',
    items: 1,
    text:
      chapter === 0
        ? 'P puts an item in and signals. C1 is awake, but it does not run yet: it still needs the lock.'
        : 'P puts an item in and signals. C1 is ready to run.',
  },
  {
    chapter,
    C1: 'ready',
    C2: 'lock',
    P: 'done',
    items: 0,
    text:
      chapter === 0
        ? 'P leaves, and C2 happens to be faster. It takes the lock, and then the item.'
        : 'Again C2 is faster and takes the item.',
    ...(chapter === 0
      ? {
          ask: {
            question: 'C1 gets the lock at last. Is its item there?',
            options: ['Yes, it was signalled', 'No'],
            answer: 'No',
            why: 'The signal said “something changed”, not “this is yours”.',
          },
        }
      : {}),
  },
];
export const moments: Moment[] = [
  ...shared(0, 'if'),
  {
    chapter: 0,
    C1: 'lock',
    C2: 'done',
    P: 'done',
    items: 0,
    text: 'With if, C1 goes straight on to take from an empty queue. That is a bug: an underflow.',
  },
  ...shared(1, 'while'),
  {
    chapter: 1,
    C1: 'lock',
    C2: 'done',
    P: 'done',
    items: 0,
    text: 'C1 takes the lock and checks the condition once more. The queue is empty.',
  },
  {
    chapter: 1,
    C1: 'asleep',
    C2: 'done',
    P: 'done',
    items: 0,
    text: 'So it waits again. Nothing broke: the loop makes an early or needless wake-up harmless.',
  },
];
const decks: Deck[] = [
  {
    id: 'arriving',
    x: 0,
    y: 0,
    cols: 3,
    label: 'Not in the queue code',
    open: true,
    tone: 'blue',
  },
  { id: 'lock', x: 4.8, y: 0, cols: 1, label: 'Lock', tone: 'teal' },
  { id: 'asleep', x: 0, y: 2.9, cols: 1, label: 'Asleep', tone: 'rose' },
  { id: 'ready', x: 2.2, y: 2.9, cols: 1, label: 'Ready', tone: 'green' },
  { id: 'queue', x: 4.8, y: 2.9, cols: 1, label: 'Queue', tone: 'amber' },
];
const TONES = { C1: 'violet', C2: 'rose', P: 'blue' } as const;

export const mesaScene: Scene = {
  title: 'Signalled, but too late',
  note: 'Mesa semantics, as in the tested model: a signal only makes a waiter ready to run.',
  chapters: ['Checked with if', 'Checked with while'],
  frames: moments.map(({ chapter, text, ask, items, ...places }, i) => ({
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...(['C1', 'C2', 'P'] as const).map((name): Block => {
        const place = places[name];
        const away = place === 'arriving' || place === 'done';
        const before = moments[i - 1];
        return {
          id: name,
          deck: away ? 'arriving' : place,
          col: away ? COLUMN[name] : 0,
          label: name,
          shape: 'pawn',
          tone: TONES[name],
          state:
            before?.chapter === chapter && before[name] !== place && !away
              ? 'active'
              : undefined,
        };
      }),
      ...(items > 0
        ? [
            {
              id: 'item',
              deck: 'queue',
              col: 0,
              label: 'a',
              tone: 'amber' as const,
            },
          ]
        : []),
    ],
  })),
};

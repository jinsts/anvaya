// A second scene: the same eight floats summed one by one and in four lanes.
// Every partial sum comes from the tested binary32 model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { sumTrace } from './lanes';

const BIG = 2 ** 24;
export const VALUES = [BIG, 1, 1, 1, 1, 1, 1, 1];
const LANES = 4;
const trace = sumTrace(VALUES);
const label = (x: number) =>
  x < BIG ? String(x) : x === BIG ? '2²⁴' : `2²⁴+${x - BIG}`;
const deck = (id: string, y: number, cols: number, name: string): Deck => ({
  id,
  x: 0,
  y,
  cols,
  label: name,
  tone: id === 'values' ? 'blue' : 'amber',
});
const values = deck('values', 0, VALUES.length, 'Values');

/** Values not yet added; the ones being added are outlined by the sum. */
const left = (from: number, chapter: number): Block[] =>
  VALUES.map((v, i): Block => ({
    id: `value ${chapter} ${i}`,
    deck: 'values',
    col: i,
    label: label(v),
    tone: 'blue',
    state: i < from ? 'muted' : undefined,
  }));

function ordered(done: number, text: string, ask?: Frame['ask']): Frame {
  return {
    chapter: 0,
    text,
    decks: [values, deck('sum', 3, 1, 'Sum')],
    blocks: [
      ...left(done, 0),
      ...(done
        ? [
            {
              id: 'running sum',
              deck: 'sum',
              col: 0,
              label: label(trace.inOrder[done - 1]!),
              tone: 'amber' as const,
              state: 'active' as const,
            },
          ]
        : []),
    ],
    ask,
  };
}

function lanes(done: number, sums: readonly number[], text: string): Frame {
  return {
    chapter: 1,
    text,
    decks: [values, deck('lanes', 3, LANES, 'Partial sums')],
    blocks: [
      ...left(done, 1),
      ...sums.map((v, i): Block => ({
        id: `lane ${i}`,
        deck: 'lanes',
        col: i,
        label: label(v),
        tone: 'amber',
        state: 'active',
      })),
    ],
  };
}
const exact = VALUES.reduce((a, b) => a + b, 0);

export const sumScene: Scene = {
  title: 'Same numbers, another order, another sum',
  note: 'Eight binary32 values: 2²⁴ and seven ones, added by the tested model. Neither order gives the exact sum.',
  chapters: ['Source order', 'Four lanes'],
  frames: [
    ordered(
      1,
      'Start with 2²⁴. Above it, a float can only hold every second integer.',
    ),
    ordered(2, 'Add 1. The result does not fit, and rounds back to 2²⁴.', {
      question: 'Six more ones are waiting. What will the sum be?',
      options: ['2²⁴', label(exact)],
      answer: label(trace.inOrder.at(-1)!),
      why: 'Each addition starts from 2²⁴ again, and loses its 1 again.',
    }),
    ordered(VALUES.length, 'All seven ones are lost, one after the other.'),
    lanes(
      LANES,
      VALUES.slice(0, LANES),
      'Four lanes: the first four values each start a partial sum of their own.',
    ),
    lanes(
      VALUES.length,
      trace.lanes,
      'The next four are added lane by lane. Three lanes hold only ones, so nothing is lost there.',
    ),
    lanes(
      VALUES.length,
      trace.pairs,
      'Now the lanes are combined in pairs. The small sums are large enough to count.',
    ),
    lanes(
      VALUES.length,
      [trace.total],
      `One value remains: ${label(trace.total)}. The exact sum is ${label(exact)}. Closer here, but a different answer, so the compiler must be told that the order does not matter.`,
    ),
  ],
};

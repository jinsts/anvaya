// The lesson's animated scene: five values summed in binary32 in two orders.
// Every total is the tested model's; the exact sums are its binary64 values.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { sumFloat32 } from './example';

export const BIG = 2 ** 24;
export const ORDERS = [
  { name: 'Large first', values: [BIG, 1, 1, 1, 1] },
  { name: 'Small first', values: [1, 1, 1, 1, BIG] },
] as const;
const decks: Deck[] = [
  { id: 'waiting', x: 0, y: 0, cols: 5, label: 'Values to add', tone: 'blue' },
  { id: 'exact', x: 0, y: 3.4, cols: 1, label: 'Exact sum', tone: 'amber' },
  {
    id: 'stored',
    x: 3,
    y: 3.4,
    cols: 1,
    label: 'binary32 total',
    tone: 'teal',
  },
];

function frames(values: readonly number[], name: string, chapter: number) {
  const { steps, total } = sumFloat32(values);
  const result: Frame[] = [];
  const waiting = (from: number): Block[] =>
    values.slice(from).map((value, i) => ({
      id: `${name} ${from + i}`,
      deck: 'waiting',
      col: from + i,
      label: String(value),
      tone: value === BIG ? 'violet' : 'blue',
    }));
  const total32 = (value: number, state?: 'active'): Block => ({
    id: `total ${name}`,
    deck: 'stored',
    col: 0,
    label: String(value),
    tone: 'teal',
    state,
  });
  const stats = (k: number) => ({
    added: k,
    'exact total': values.slice(0, k).reduce((a, b) => a + b, 0),
    'binary32 total': k ? steps[k - 1]!.stored : 0,
  });
  result.push({
    chapter,
    decks,
    blocks: [...waiting(0), total32(0)],
    stats: stats(0),
    text:
      chapter === 0
        ? 'Add the large value first, then four ones. The total is rounded to binary32 after every addition.'
        : 'Now the same five values, with the ones first.',
  });
  steps.forEach((step, k) => {
    const lossy = step.wide !== step.stored;
    const firstLoss =
      lossy && !steps.slice(0, k).some((s) => s.wide !== s.stored);
    if (firstLoss)
      result.push({
        chapter,
        decks,
        blocks: [
          ...waiting(k + 1),
          {
            id: `${name} ${k}`,
            deck: 'exact',
            col: 0,
            label: String(step.wide),
            tone: 'amber',
            state: 'active',
          },
          total32(steps[k - 1]!.stored),
        ],
        stats: stats(k),
        text: `The exact sum is ${step.wide}. Here binary32 values are 2 apart, so this one falls halfway between two neighbors.`,
        ask: {
          question: 'Which total does binary32 keep?',
          options: [
            String(step.stored),
            String(step.wide),
            String(step.stored + 2),
          ],
          answer: String(step.stored),
          why: 'A tie goes to the neighbor whose last fraction bit is 0.',
        },
      });
    result.push({
      chapter,
      decks,
      blocks: [...waiting(k + 1), total32(step.stored, 'active')],
      stats: stats(k + 1),
      text: lossy
        ? firstLoss
          ? `The tie rounds to ${step.stored}. The 1 is gone, and nothing reports it.`
          : `The ${k === 2 ? 'second' : k === 3 ? 'third' : 'fourth'} 1 meets the same tie and disappears: the total is still ${step.stored}.`
        : step.add === BIG
          ? k === 0
            ? `Add ${step.add}. It is stored exactly.`
            : `Add ${step.add}. The exact sum ${step.wide} is a binary32 value, so all four ones survive.`
          : `Add 1. The total, ${step.stored}, is stored exactly: near small values the gaps are small.`,
    });
  });
  result.at(-1)!.text += ` Final total: ${total}.`;
  return result;
}

export const scene: Scene = {
  title: 'The same five values, two totals',
  note: 'Real binary32 rounding, computed by the lesson’s model.',
  chapters: ORDERS.map((order) => order.name),
  frames: ORDERS.flatMap(({ name, values }, i) => frames(values, name, i)),
};

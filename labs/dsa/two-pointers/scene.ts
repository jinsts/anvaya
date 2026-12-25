// The lesson's animated scene: two pointers close in on a sum, and then fail
// on unsorted values. Every step is a step of the tested scan.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { READINGS, TARGET, findPair, inwardScan } from './model';

export const UNSORTED = { values: [12, 48, 24, 36], target: 60 } as const;
export const runs = [
  { values: READINGS, target: TARGET, ...findPair(READINGS, TARGET) },
  { ...UNSORTED, ...inwardScan(UNSORTED.values, UNSORTED.target) },
];

/** After `k` sums; `met` moves the pointers on after the last one. */
function frame(
  chapter: number,
  k: number,
  text: string,
  options: { met?: boolean; missed?: boolean; ask?: Frame['ask'] } = {},
): Frame {
  const { values, target, steps } = runs[chapter]!;
  const step = steps[k - 1];
  let { i, j } = step ?? steps[0]!;
  if (options.met && step) {
    if (step.move === 'left') i++;
    else j--;
  }
  const found = step?.move === 'found';
  return {
    chapter,
    text,
    ask: options.ask,
    decks: [
      {
        id: 'values',
        x: 0,
        y: 0,
        cols: values.length,
        names: values.map((_, col) => String(col)),
        label: chapter ? 'Not sorted' : 'Sorted readings',
        tone: chapter ? 'rose' : 'blue',
      },
    ],
    blocks: values.map((value, col): Block => ({
      id: `${chapter} value ${value}`,
      deck: 'values',
      col,
      label: String(value),
      tone:
        found && (col === i || col === j) ? 'green' : chapter ? 'rose' : 'blue',
      state: options.missed
        ? undefined
        : col < i || col > j
          ? 'muted'
          : col === i || col === j
            ? 'active'
            : undefined,
    })),
    tags: [
      { id: 'i', deck: 'values', col: i, label: 'i' },
      { id: 'j', deck: 'values', col: j, label: 'j' },
    ],
    stats: {
      target,
      sum: step && !options.met ? step.sum : '–',
      sums: k,
    },
  };
}

export const scene: Scene = {
  title: 'Close in from both ends',
  note: 'The tested scan. The model’s own search refuses unsorted values; the last chapter runs the bare scan to show why.',
  chapters: ['Find 66', 'Without the order'],
  frames: [
    frame(0, 0, 'Five sorted readings. One pointer starts at each end.'),
    frame(0, 1, '12 + 48 = 60. That is too small.', {
      ask: {
        question: 'Which pointer should move?',
        options: ['i, to a larger value', 'j, to a smaller value'],
        answer: 'i, to a larger value',
        why: '48 is already the largest partner there is. Only a larger left value can help.',
      },
    }),
    frame(0, 2, 'So i moves to 24, and 12 is out. 24 + 48 = 72 is too large.'),
    frame(0, 3, 'So j moves to 36. 24 + 36 = 60, too small again.'),
    frame(
      0,
      4,
      'And i moves to 30. 30 + 36 = 66. Found, with four sums instead of up to ten.',
    ),
    frame(
      1,
      0,
      'Now four values in no order, and a target of 60. Two pairs fit: 12 + 48 and 24 + 36.',
      {
        ask: {
          question: 'Will the scan find one of them?',
          options: ['Yes, both', 'Yes, one', 'No'],
          answer: 'No',
          why: 'Its moves are only right if values grow from left to right.',
        },
      },
    ),
    frame(
      1,
      1,
      '12 + 36 = 48 is too small, so 12 will be dropped. But its partner, 48, is still ahead.',
    ),
    frame(
      1,
      2,
      '48 + 36 = 84 is too large. Next to go is 36, the partner of 24.',
    ),
    frame(1, 3, '48 + 24 = 72 is too large as well.'),
    frame(
      1,
      3,
      'The pointers have met, and the scan reports nothing. Both answers were there.',
      { met: true, missed: true },
    ),
  ],
};

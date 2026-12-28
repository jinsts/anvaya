// The lesson's second scene: every pair as a cube, and which of them each
// move rules out. The rulings are the tested `pairGrid`'s.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { MISSING_TARGET, READINGS, TARGET, findPair, pairGrid } from './model';

const N = READINGS.length;
export const PAIRS = (N * (N - 1)) / 2;
export const searches = [TARGET, MISSING_TARGET].map((target) => ({
  target,
  cells: pairGrid(READINGS, target),
  ...findPair(READINGS, target),
}));
const TONES = ['blue', 'teal', 'violet', 'amber'] as const;
/** One platform per left value, holding its pairs with every later value. */
const decks: Deck[] = READINGS.slice(0, -1).map((value, i) => ({
  id: `row ${i}`,
  x: i,
  y: i * 2.8,
  cols: N - 1 - i,
  names: READINGS.slice(i + 1).map(String),
  label: `${value} with`,
  tone: TONES[i],
}));

/** `summed` sums are computed and the first `ruled` moves have been made. */
function frame(
  chapter: number,
  summed: number,
  ruled: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { target, cells, steps } = searches[chapter]!;
  const left = cells.filter(
    (c) => c.found || c.step === null || c.step > ruled,
  );
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: cells.map((c): Block => {
      const at = steps.findIndex((s) => s.i === c.i && s.j === c.j);
      const known = at >= 0 && at < summed;
      return {
        id: `pair ${c.i} ${c.j}`,
        deck: `row ${c.i}`,
        col: c.j - c.i - 1,
        label: known ? String(steps[at]!.sum) : left.includes(c) ? '?' : '–',
        tone: known && c.found ? 'green' : TONES[c.i],
        state: !left.includes(c)
          ? 'muted'
          : known && at === summed - 1
            ? 'active'
            : undefined,
      };
    }),
    stats: { target, sums: summed, 'pairs left': left.length },
  };
}

export const scene: Scene = {
  title: 'One sum rules out a whole line',
  note: 'The tested model. Each cube is one pair of readings: the platform names the left value, the cell the right one. Pale pairs are ruled out.',
  chapters: ['Target 66', 'Target 50'],
  frames: [
    frame(
      0,
      0,
      0,
      'Five readings make ten pairs. The scan starts with the smallest and the largest: 12 with 48.',
    ),
    frame(0, 1, 0, '12 + 48 = 60, which is below 66.', {
      question: 'Which pairs can go without another sum?',
      options: ['Only 12 with 48', 'All of 12’s pairs', 'All pairs with 48'],
      answer: 'All of 12’s pairs',
      why: '48 is the largest partner. If 12 is too small with that one, it is too small with every other.',
    }),
    frame(
      0,
      1,
      1,
      'So the whole first platform goes. That is what moving i means.',
    ),
    frame(
      0,
      2,
      1,
      '24 + 48 = 72 is above 66, and 24 is the smallest left value that remains.',
      {
        question: 'Which pairs can go now?',
        options: ['All of 24’s pairs', 'All pairs with 48'],
        answer: 'All pairs with 48',
        why: 'If even the smallest partner makes 48 too large, every other does too.',
      },
    ),
    frame(
      0,
      2,
      2,
      'Every remaining pair with 48 goes. That is what moving j means.',
    ),
    frame(0, 3, 3, '24 + 36 = 60 is too small, so the rest of 24’s pairs go.'),
    frame(
      0,
      4,
      3,
      '30 + 36 = 66. Only one pair was left, and it is the answer.',
    ),
    frame(
      1,
      0,
      0,
      'Now a target of 50, which no pair reaches. All ten are open again.',
      {
        question: 'How many sums until the scan can be sure?',
        options: ['Four', 'Seven', 'Ten'],
        answer: 'Four',
        why: 'Each sum moves one pointer, and the gap between them starts at four.',
      },
    ),
    frame(1, 1, 1, '12 + 48 = 60 is too large. All pairs with 48 go.'),
    frame(1, 2, 2, '12 + 36 = 48 is too small. The rest of 12’s pairs go.'),
    frame(1, 3, 3, '24 + 36 = 60 is too large. No more pairs with 36.'),
    frame(
      1,
      4,
      4,
      '24 + 30 = 54 is too large, and that was the last pair. So no pair makes 50.',
    ),
  ],
};

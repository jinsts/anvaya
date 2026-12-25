// The lesson's animated scene: eight units of work, two of which cannot be
// shared, on more and more cores. Totals are checked against amdahl().
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';

export const SERIAL = 2;
export const PARALLEL = 6;
const TOTAL = SERIAL + PARALLEL;
export const CORES = [1, 2, 3, 6];
export const finish = (cores: number) => SERIAL + PARALLEL / cores;

function frame(
  chapter: number,
  cores: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const decks: Deck[] = [
    {
      id: 'time',
      x: 0,
      y: 0,
      cols: TOTAL,
      rows: Math.max(...CORES),
      label: 'Time, one row per core',
      tone: 'blue',
    },
  ];
  const blocks: Block[] = Array.from({ length: TOTAL }, (_, i) => {
    const p = i - SERIAL;
    return {
      id: `work ${i}`,
      deck: 'time',
      col: p < 0 ? i : SERIAL + Math.floor(p / cores),
      row: p < 0 ? 0 : p % cores,
      label: p < 0 ? 'S' : '',
      tone: p < 0 ? 'rose' : 'teal',
    };
  });
  return {
    chapter,
    text,
    decks,
    blocks,
    tags: [{ id: 'end', deck: 'time', col: finish(cores) - 1, label: 'done' }],
    stats: {
      cores,
      time: finish(cores),
      speedup: `${Number((TOTAL / finish(cores)).toFixed(2))}×`,
    },
    ask,
  };
}
const limit = 1 / (SERIAL / TOTAL);

/** What is left when the shared part takes no time at all. */
function limited(text: string): Frame {
  const last = frame(2, 6, text);
  return {
    ...last,
    blocks: last.blocks.slice(0, SERIAL),
    tags: [{ id: 'end', deck: 'time', col: SERIAL - 1, label: 'done' }],
    stats: { cores: 'no limit', time: SERIAL, speedup: `${limit}×` },
  };
}
const guess = TOTAL / finish(6);

export const scene: Scene = {
  title: 'The part that will not split',
  note: 'An ideal fixed workload: sharing adds no cost. S is serial work, one unit at a time; the green units can be shared.',
  chapters: ['One core', 'More cores', 'The limit'],
  frames: [
    frame(
      0,
      1,
      `Eight units of work on one core. Two of them, a quarter, must run alone: f = ${SERIAL / TOTAL}.`,
    ),
    frame(
      1,
      2,
      'A second core takes half of the shared part. The serial part does not move.',
    ),
    frame(
      1,
      3,
      `Three cores: half the time. The shared part went from ${PARALLEL} units to ${PARALLEL / 3}.`,
      {
        question: 'Doubling to six cores: how much faster than one core?',
        options: ['6×', '4×', `${guess.toFixed(2)}×`],
        answer: `${guess.toFixed(2)}×`,
        why: `Only the ${PARALLEL / 3} shared units shrink. The ${SERIAL} serial units stay.`,
      },
    ),
    frame(
      1,
      6,
      `Twice the cores saved a single unit of time. Now ${SERIAL} of the ${finish(6)} units are serial.`,
    ),
    limited(
      `Even if the shared part took no time at all, ${SERIAL} units would remain: ${TOTAL} ÷ ${SERIAL} = ${limit}× is the limit.`,
    ),
  ],
};

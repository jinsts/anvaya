// A conceptual scene of the Spectre bounds-check variant, after the original
// paper. It shows the mechanism only: no attack code, no timing values.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';

const LENGTH = 3;
/** The illustrative secret; it decides which probe line is touched. */
export const SECRET = 5;
const LINES = 8;
const decks: Deck[] = [
  {
    id: 'data',
    x: 0,
    y: 0,
    cols: LENGTH,
    label: 'Array: allowed',
    names: ['0', '1', '2'],
    tone: 'blue',
  },
  { id: 'secret', x: 4.6, y: 0, cols: 1, label: 'Secret', tone: 'rose' },
  {
    id: 'probe',
    x: -1,
    y: 3.4,
    cols: LINES,
    label: 'Probe array: which lines are cached?',
    names: Array.from({ length: LINES }, (_, i) => String(i)),
    tone: 'teal',
  },
];

function frame(
  chapter: number,
  text: string,
  options: {
    reading?: number | 'secret';
    cached?: number;
    timing?: boolean;
    check: string;
    ask?: Frame['ask'];
  },
): Frame {
  const { reading, cached, timing, check, ask } = options;
  const blocks: Block[] = [
    ...['a', 'b', 'c'].map((label, i): Block => ({
      id: `value ${i}`,
      deck: 'data',
      col: i,
      label,
      tone: 'blue',
      state: reading === i ? 'active' : undefined,
    })),
    {
      id: 'the secret',
      deck: 'secret',
      col: 0,
      label: reading === 'secret' ? String(SECRET) : '?',
      tone: 'rose',
      state: reading === 'secret' ? 'active' : undefined,
    },
  ];
  if (cached !== undefined)
    blocks.push({
      id: 'cached line',
      deck: 'probe',
      col: cached,
      label: timing ? 'fast' : `L${cached}`,
      tone: 'amber',
      state: 'active',
    });
  return {
    chapter,
    text,
    decks,
    blocks,
    links:
      reading === 'secret' && cached !== undefined
        ? [{ id: 'leak', from: 'the secret', to: 'cached line' }]
        : [],
    stats: { 'bounds check': check },
    ask,
  };
}

export const spectreScene: Scene = {
  title: 'What a discarded read leaves behind',
  note: 'A conceptual picture of Spectre’s bounds-check variant with a made-up secret. Real attacks and defenses are more involved.',
  chapters: ['Train', 'Mispredict', 'Measure'],
  frames: [
    frame(
      0,
      'Code checks an index before it reads an array. The attacker calls it many times with allowed indexes.',
      {
        reading: 1,
        check: 'passes',
      },
    ),
    frame(
      0,
      'Every check passes, so the branch predictor learns to expect that.',
      {
        reading: 2,
        check: 'passes, as predicted',
      },
    ),
    frame(
      1,
      'Now an index far outside the array. The check takes time, and the processor does not wait: it predicts “passes” and reads on.',
      {
        reading: 'secret',
        check: 'not known yet',
      },
    ),
    frame(
      1,
      `Still ahead of the check, the code uses the value it read to pick a line of a second array. The value is ${SECRET}, so line ${SECRET} is fetched.`,
      {
        reading: 'secret',
        cached: SECRET,
        check: 'not known yet',
      },
    ),
    frame(
      1,
      'The check fails. The processor discards everything it did ahead: the registers never show the secret.',
      {
        cached: SECRET,
        check: 'fails',
        ask: {
          question: 'Is every trace of the discarded read gone?',
          options: ['Yes', 'No'],
          answer: 'No',
          why: 'Registers and memory are restored, but the fetched line stays in the cache.',
        },
      },
    ),
    frame(
      2,
      `The attacker times a read of every line. One is fast, and its number, ${SECRET}, is the secret.`,
      {
        cached: SECRET,
        timing: true,
        check: 'failed',
      },
    ),
  ],
};

// The lesson's animated scene: a loop branch trains a two-bit counter, then a
// one-bit predictor sees the same outcomes. Every state is the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { STATE_NAMES, STREAMS, predict, type PredictorKind } from './predictor';

const SHOWN = 8;
export const OUTCOMES = STREAMS.find((s) => s.id === 'loop')!.outcomes.slice(
  0,
  SHOWN,
);
const EXIT = OUTCOMES.indexOf(false);
const decksFor = (kind: PredictorKind): Deck[] => {
  const half = kind === 'two-bit' ? 2 : 1;
  const names = STATE_NAMES[kind].map((_, i) => String(i));
  return [
    {
      id: 'no',
      x: 2 - half,
      y: 0,
      cols: half,
      label: half === 2 ? 'Guess: not taken' : 'Not taken',
      names: names.slice(0, half),
      tone: 'violet',
    },
    {
      id: 'yes',
      x: 3,
      y: 0,
      cols: half,
      label: half === 2 ? 'Guess: taken' : 'Taken',
      names: names.slice(half),
      tone: 'teal',
    },
    {
      id: 'outcomes',
      x: -1,
      y: 2.9,
      cols: SHOWN,
      label: 'What the branch really did',
      tone: 'blue',
    },
  ];
};

function run(kind: PredictorKind) {
  const steps = predict(OUTCOMES, kind);
  const half = kind === 'two-bit' ? 2 : 1;
  return (
    chapter: number,
    done: number,
    text: string,
    ask?: Frame['ask'],
  ): Frame => {
    const state = done ? steps[done - 1]!.next : steps[0]!.state;
    const blocks: Block[] = [
      {
        id: `counter ${kind}`,
        deck: state < half ? 'no' : 'yes',
        col: state % half,
        label: 'guess',
        shape: 'pawn',
        tone: 'amber',
        state: 'active',
      },
      ...steps.slice(0, done).map((step, i) => ({
        id: `outcome ${kind} ${i}`,
        deck: 'outcomes',
        col: i,
        label: step.outcome ? 'T' : 'N',
        tone: step.correct ? ('green' as const) : ('rose' as const),
        state: i === done - 1 ? ('active' as const) : undefined,
      })),
    ];
    return {
      chapter,
      text,
      decks: decksFor(kind),
      blocks,
      stats: {
        right: steps.slice(0, done).filter((s) => s.correct).length,
        wrong: steps.slice(0, done).filter((s) => !s.correct).length,
      },
      ask,
    };
  };
}

const two = run('two-bit');
const one = run('one-bit');
const next = predict(OUTCOMES, 'two-bit')[EXIT + 1]!;
export const scene: Scene = {
  title: 'A counter learns a loop',
  note: 'The tested predictor on a branch that is taken five times, then not. T is taken, N is not; green was guessed right, red wrong.',
  chapters: ['Learn', 'Loop exit', 'With one bit'],
  frames: [
    two(
      0,
      0,
      'The predictor is a counter from 0 to 3. In states 2 and 3 it guesses “taken”. It starts at 1, so its first guess is “not taken”.',
    ),
    two(
      0,
      1,
      'The loop continues: taken. A wrong guess, and the counter moves up one, to 2.',
    ),
    two(
      0,
      2,
      'Taken again, and this time the guess was right. The counter reaches 3.',
    ),
    two(
      0,
      3,
      'Taken, and right. The counter is already at the top, so it stays there.',
    ),
    two(0, EXIT, 'The rest of the loop is guessed correctly.'),
    two(
      1,
      EXIT + 1,
      'The loop ends: not taken. A wrong guess, but the counter drops only one step, to 2.',
      {
        question:
          'The loop starts again, and its branch is taken. Will the guess be right?',
        options: ['Right', 'Wrong'],
        answer: next.correct ? 'Right' : 'Wrong',
        why: 'State 2 still guesses “taken”. One surprise did not change its mind.',
      },
    ),
    two(
      1,
      EXIT + 2,
      'Right, and the counter is back at 3. A loop costs one wrong guess per exit.',
    ),
    two(1, SHOWN, 'The second run continues as if nothing had happened.'),
    one(
      2,
      EXIT,
      'Now a predictor with one bit, which repeats the last outcome. It learns the loop just as fast.',
    ),
    one(
      2,
      EXIT + 1,
      'The loop ends. Wrong, as before, but now its only memory says “not taken”.',
    ),
    one(
      2,
      EXIT + 2,
      'So it is wrong again when the loop restarts: two wrong guesses for every exit.',
    ),
    one(
      2,
      SHOWN,
      'Then it recovers. The second bit is what absorbs a single surprise.',
    ),
  ],
};

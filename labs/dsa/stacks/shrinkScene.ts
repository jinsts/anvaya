// The lesson's second scene: the same pushes and pops at a full buffer's edge
// under two shrink rules. Buffers and copies are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  BOUNDARY_FILL,
  boundaryRun,
  type Run,
  type ShrinkPolicy,
} from './model';

const RULES: {
  id: ShrinkPolicy;
  label: string;
  tone: Deck['tone'];
}[] = [
  { id: 'half', label: 'Halves at half full', tone: 'rose' },
  { id: 'quarter', label: 'Halves at a quarter full', tone: 'teal' },
];
export const runs: Record<ShrinkPolicy, Run> = {
  half: boundaryRun('half'),
  quarter: boundaryRun('quarter'),
};
const OPS = runs.half.steps.length;

function frame(
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const now = RULES.map((rule) => {
    const steps = runs[rule.id].steps.slice(0, k);
    const step = steps.at(-1);
    return {
      ...rule,
      buffer: step?.buffer ?? (BOUNDARY_FILL as readonly number[]),
      generation: steps.filter((s) => s.resized).length,
      copied: step?.copied ?? 0,
      copies: step?.copies ?? 0,
      pushed: step && step.op !== 'pop' ? step.value : null,
    };
  });
  return {
    chapter,
    text,
    ask,
    decks: now.map((r, i) => ({
      id: r.id,
      x: 0,
      y: i * 3,
      cols: r.buffer.length,
      label: r.label,
      tone: r.tone,
    })),
    blocks: now.flatMap((r) =>
      r.buffer.flatMap((value, col): Block[] =>
        value === null
          ? []
          : [
              {
                // A new buffer gets new pieces, so a copied value lands again.
                id: `${r.id} buffer ${r.generation} value ${value}`,
                deck: r.id,
                col,
                label: String(value),
                tone: r.tone,
                state: r.copied || value === r.pushed ? 'active' : undefined,
              },
            ],
      ),
    ),
    stats: {
      operations: k,
      'copies, half rule': now[0]!.copies,
      'copies, quarter rule': now[1]!.copies,
    },
  };
}

export const scene: Scene = {
  title: 'Shrinking too eagerly',
  note: 'The tested model, from a full buffer of four. Bright cubes were written in this step: copied, or just pushed.',
  chapters: ['One step over the edge', 'Back and forth'],
  frames: [
    frame(
      0,
      0,
      'Two stacks, each full with four values. They differ only in when they shrink.',
    ),
    frame(0, 1, 'Push 72. Both double, and both copy four values.', {
      question:
        'Now pop. That leaves four values in eight cells. Which stack copies?',
      options: ['Both', 'Only the half rule', 'Only the quarter rule'],
      answer: 'Only the half rule',
      why: 'Four of eight is half full. A quarter would be two.',
    }),
    frame(
      0,
      2,
      'The first halves its buffer and copies four values again. It is full, just like at the start.',
    ),
    frame(
      1,
      3,
      'Push 84. The first has to double once more. The second still has room.',
    ),
    frame(1, 4, 'Pop, and the first halves again. The second does nothing.'),
    frame(
      1,
      OPS,
      `Four operations later: ${runs.half.copies} copies against ${runs.quarter.copies}. The first copies its whole stack every single time.`,
    ),
  ],
};

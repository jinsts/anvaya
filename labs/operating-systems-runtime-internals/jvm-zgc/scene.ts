// The lesson's animated scene: two ZGC collections on a time line. Times and
// pauses are read from the example log by the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, summarizeZ } from './zgclog';

const COLS = 8;
const time = (line: string) =>
  Math.round(Number(/^\[(\d+\.\d+)s\]/.exec(line)![1]) * 1000);

/** One collection: its length and its pauses, in ms from its start. */
export function collection(gc: number) {
  const lines = EXAMPLE.filter((l) => l.includes(`GC(${gc}) `));
  const start = Math.min(...lines.map(time));
  const pauses = lines.flatMap((line) =>
    summarizeZ([line]).pauses.map((p) => ({ ...p, at: time(line) - start })),
  );
  return { pauses, length: time(lines.at(-1)!) - start };
}
export const runs = [collection(1), collection(0)];

function frame(
  chapter: number,
  now: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { pauses, length } = runs[chapter]!;
  const cell = length / COLS;
  const seen = pauses.filter((p) => p.at <= now);
  const done = now / cell;
  const names = Array.from({ length: COLS }, (_, i) => String(i * cell));
  const lane = (id: string, y: number, label: string, tone: Deck['tone']) => ({
    id,
    x: 0,
    y,
    cols: COLS,
    label,
    names,
    tone,
  });
  // The marking ends at the last Mark End before moving begins.
  const markEnd = pauses.filter((p) => p.kind === 'mark-end')[0]!.at;
  const moveStart = pauses.filter((p) => p.kind === 'relocate-start')[0]!.at;
  const phase = (t: number) =>
    chapter === 1 ? 'gc' : t < markEnd ? 'mrk' : t < moveStart ? 'sel' : 'mov';
  const total = seen.reduce((sum, p) => sum + p.ms, 0);
  return {
    chapter,
    text,
    ask,
    decks: [
      lane('program', 0, `Program, ${cell} ms a cell`, 'green'),
      lane('zgc', 3, 'ZGC, beside it', 'violet'),
      lane('pauses', 6, 'Pauses, far too large here', 'rose'),
    ],
    blocks: [
      ...Array.from({ length: done }, (_, i): Block[] => [
        {
          id: `program ${i}`,
          deck: 'program',
          col: i,
          label: 'run',
          tone: 'green',
        },
        {
          id: `zgc ${i}`,
          deck: 'zgc',
          col: i,
          label: phase(i * cell),
          tone: 'violet',
        },
      ]).flat(),
      ...seen.map((p, i): Block => {
        const col = Math.floor(p.at / cell);
        return {
          id: `pause ${i}`,
          deck: 'pauses',
          col,
          z: seen.slice(0, i).filter((q) => Math.floor(q.at / cell) === col)
            .length,
          label: `.${p.ms.toFixed(3).slice(2)}`,
          tone: 'rose',
          state: p.at === now ? 'active' : undefined,
        };
      }),
    ],
    stats: {
      time: `${now} ms`,
      pauses: seen.length,
      'stopped for': `${total.toFixed(3)} ms`,
    },
  };
}
const stopped = (chapter: number) =>
  runs[chapter]!.pauses.reduce((sum, p) => sum + p.ms, 0).toFixed(3);

export const scene: Scene = {
  title: 'Collecting while the program runs',
  note: 'An illustrative log read by the tested model. A rose cube is one pause, with its length in ms; drawn to scale it would be too thin to see. ZGC’s cubes: mrk marks, sel selects regions to empty, mov moves their objects.',
  chapters: ['A minor collection', 'A major collection'],
  frames: [
    frame(
      0,
      0,
      'Mark Start: the program stops for 0.018 ms, about a fiftieth of a millisecond, and goes on.',
    ),
    frame(
      0,
      5,
      'ZGC marked the young generation while the program ran. Mark End is the second short stop.',
      {
        question: `The whole collection takes ${runs[0]!.length} ms. How long is the program stopped in all?`,
        options: [`${stopped(0)} ms`, '3.5 ms', '10 ms'],
        answer: `${stopped(0)} ms`,
        why: 'Only the three pauses stop it. G1 would move the objects inside a pause; ZGC moves them while the program runs.',
      },
    ),
    frame(
      0,
      10,
      'It selected the regions to empty, also beside the program. Now the third stop, Relocate Start. Moving comes next.',
    ),
    frame(
      0,
      20,
      'The objects were moved while requests went on. But ZGC needed CPU time for all of it.',
    ),
    frame(
      1,
      0,
      `A major collection takes both generations: ${runs[1]!.length} ms instead of ${runs[0]!.length}, with ${runs[1]!.pauses.length} pauses. It starts with one, too.`,
      {
        question:
          'There is four times as much time to cover. Are the pauses longer as well?',
        options: ['About four times', 'No'],
        answer: 'No',
        why: 'The long work is not done in the pauses, so they need not grow with it.',
      },
    ),
    frame(1, 10, 'Mark End and Relocate Start for the young generation.'),
    frame(
      1,
      60,
      'And the same two for the old generation. None is longer than the very first.',
    ),
    frame(
      1,
      80,
      `${stopped(1)} ms stopped in ${runs[1]!.length} ms. The price is CPU time, and room in the heap to keep going meanwhile.`,
    ),
  ],
};

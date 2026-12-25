// A second scene: five instructions behind a cache miss, issued in order and
// then out of order. Every cycle's state comes from the tested reorder buffer.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { ROB_PROGRAM, reorderBuffer } from './predictor';

const N = ROB_PROGRAM.length;
const NAMES = ROB_PROGRAM.map((i) => i.text.split(' ')[0]!);
const decks: Deck[] = [
  { id: 'units', x: 0, y: 0, cols: N, label: 'Executing now', tone: 'amber' },
  {
    id: 'buffer',
    x: 0,
    y: 2.9,
    cols: N,
    label: 'Reorder buffer, program order',
    tone: 'violet',
  },
  {
    id: 'committed',
    x: 0,
    y: 5.8,
    cols: N,
    label: 'Committed',
    tone: 'teal',
  },
];
export type Mode = 'in-order' | 'out-of-order';

function run(chapter: number, mode: Mode) {
  const { rows } = reorderBuffer(ROB_PROGRAM, mode);
  return (cycle: number, text: string, ask?: Frame['ask']): Frame => {
    const blocks = rows.flatMap((row, i): Block[] => {
      if (cycle < row.dispatch) return [];
      const running = cycle >= row.start && cycle <= row.complete;
      const committed = cycle >= row.commit;
      const done = cycle > row.complete;
      return [
        {
          id: `${mode} ${i}`,
          deck: committed ? 'committed' : running ? 'units' : 'buffer',
          col: i,
          label: NAMES[i]!,
          tone: done ? 'green' : running ? 'amber' : 'violet',
          state: running ? 'active' : undefined,
        },
      ];
    });
    return {
      chapter,
      text,
      at: ROB_PROGRAM.flatMap((_, i) =>
        cycle >= rows[i]!.start && cycle <= rows[i]!.complete
          ? [`line ${i}`]
          : [],
      ),
      decks,
      blocks,
      stats: {
        cycle,
        committed: rows.filter((r) => r.commit <= cycle).length,
      },
      ask,
    };
  };
}
const slow = run(0, 'in-order');
const fast = run(1, 'out-of-order');
const inOrder = reorderBuffer(ROB_PROGRAM, 'in-order');
const outOfOrder = reorderBuffer(ROB_PROGRAM, 'out-of-order');

export const orderScene: Scene = {
  title: 'Working ahead of a cache miss',
  note: 'The tested reorder-buffer model: one instruction enters per cycle, one commits per cycle, and the load takes eight cycles. Green cubes are finished.',
  chapters: ['In order', 'Out of order', 'Commit'],
  listings: [
    {
      title: 'Program order',
      lines: ROB_PROGRAM.map((i, k) => [`line ${k}`, i.text] as const),
    },
  ],
  frames: [
    slow(1, 'The load misses in the cache. It will take eight cycles.'),
    slow(
      5,
      'Issued in order, everything behind the load waits, although mul and sub do not need its result.',
    ),
    slow(
      9,
      'The load has finished, and only now does the next instruction, add, start.',
    ),
    slow(
      inOrder.cycles,
      `The last instruction commits in cycle ${inOrder.cycles}.`,
    ),
    fast(
      3,
      'Now out of order. add needs r1 and must wait, but mul has all its operands and starts at once.',
    ),
    fast(4, 'sub starts beside it. Three instructions run at the same time.'),
    fast(
      6,
      'The last instruction, and, needed the results of mul and sub. Both are ready, so it runs, while the load is still waiting for memory.',
    ),
    fast(8, 'Three instructions have finished before the load.', {
      question: 'May the results of those three be committed now?',
      options: ['Yes', 'No'],
      answer:
        outOfOrder.rows[2]!.commit > outOfOrder.rows[0]!.commit ? 'No' : 'Yes',
      why: 'If the load faulted, nothing after it may have happened. Results become visible in program order.',
    }),
    {
      ...fast(
        9,
        'The load commits first. add has its operand at last, and runs.',
      ),
      chapter: 2,
    },
    {
      ...fast(11, 'Then add, then mul: one per cycle, in program order.'),
      chapter: 2,
    },
    {
      ...fast(
        outOfOrder.cycles,
        `Done in cycle ${outOfOrder.cycles} instead of ${inOrder.cycles}. The program sees the same results as if it had run in order.`,
      ),
      chapter: 2,
    },
  ],
};

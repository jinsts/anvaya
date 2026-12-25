// The lesson's animated scene: three short programs moving through the five
// stages. Where each instruction is in each cycle comes from the tested schedule.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { PROGRAMS, schedule, type Stage } from './pipeline';

const STAGES: Stage[] = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const decks: Deck[] = [
  {
    id: 'pipe',
    x: 0,
    y: 0,
    cols: STAGES.length,
    label: 'Pipeline stages',
    names: STAGES,
    tone: 'blue',
  },
];
const RUNS = ['reordered', 'load-use', 'branch'].map((id) => {
  const { program } = PROGRAMS.find((p) => p.id === id)!;
  return { id, program, ...schedule(program, { forwarding: true }) };
});
const TONES = ['blue', 'violet', 'teal', 'green', 'violet'] as const;
const mnemonic = (text: string) => text.replace(/^\w+: /, '').split(' ')[0]!;

function cycle(
  chapter: number,
  at: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const run = RUNS[chapter]!;
  const blocks: Block[] = [];
  let working: number | undefined;
  let decoding: number | undefined;
  let newest: number | undefined;
  run.rows.forEach((row, r) => {
    const cell = row.cells[at - 1];
    const color = TONES[row.index]!;
    if (cell === 'flushed' || (row.stalls && row.ex)) {
      // The slot a stall or a flush leaves empty travels on like a piece.
      const empty: number[] =
        row.stalls && row.ex
          ? Array.from({ length: row.stalls }, (_, k) => at - (row.ex! - 1 - k))
          : [];
      empty.forEach((moved, k) => {
        if (moved >= 0 && moved <= 2)
          blocks.push({
            id: `bubble ${chapter} ${r} ${k}`,
            deck: 'pipe',
            col: 2 + moved,
            label: 'bubble',
            tone: 'amber',
            state: 'muted',
          });
      });
    }
    if (!cell || cell === 'flushed') return;
    const stage = [...row.cells.slice(0, at)]
      .reverse()
      .find((c): c is Stage => STAGES.includes(c as Stage))!;
    if (stage === 'EX') working = row.index;
    if (stage === 'ID') decoding ??= row.index;
    newest = row.index;
    blocks.push({
      id: `instruction ${chapter} ${r}`,
      deck: 'pipe',
      col: STAGES.indexOf(stage),
      label: mnemonic(row.instruction.text),
      tone: cell === 'stall' ? 'amber' : color,
      state: cell === 'stall' ? 'active' : undefined,
    });
  });
  return {
    chapter,
    text,
    at: [`${run.id} ${working ?? decoding ?? newest}`],
    decks,
    blocks,
    stats: {
      cycle: at,
      finished: run.rows.filter((r) => !r.flushed && r.ex! + 2 <= at).length,
    },
    ask,
  };
}

const [ideal, loadUse, branch] = RUNS as [
  (typeof RUNS)[0],
  (typeof RUNS)[0],
  (typeof RUNS)[0],
];
const count = ideal.program.length;

export const scene: Scene = {
  title: 'Instructions sharing a pipeline',
  note: 'The lesson’s five-stage teaching pipeline with forwarding on. Each step is one clock cycle, unless the text says it skips ahead.',
  chapters: ['Overlap', 'Load-use bubble', 'Taken branch'],
  listings: RUNS.map((run, i) => ({
    title: ['No waiting', 'Load, then use', 'A taken branch'][i]!,
    lines: run.program.map(
      (instruction, k) => [`${run.id} ${k}`, instruction.text] as const,
    ),
  })),
  frames: [
    cycle(
      0,
      1,
      'The load enters IF, where it is fetched. The other four stages are idle.',
    ),
    cycle(
      0,
      2,
      'It moves on to ID, and the next instruction is fetched right behind it.',
    ),
    cycle(0, 3, 'Every cycle one more instruction enters.'),
    cycle(
      0,
      4,
      'Four instructions are now in progress, each using a different part of the processor.',
    ),
    cycle(
      0,
      5,
      'The load finishes in WB. add needs the loaded r1, and forwarding hands it over just in time for EX.',
    ),
    cycle(
      0,
      ideal.cycles,
      `Skip ahead: all ${count} finish in ${ideal.cycles} cycles. One at a time they would take ${count} × ${STAGES.length} = ${count * STAGES.length}.`,
    ),
    cycle(
      1,
      3,
      'The same work in another order: now add, which needs r1, comes right after the load.',
      {
        question: 'Can add enter EX in the next cycle?',
        options: ['Yes', 'No, it must wait'],
        answer: loadUse.bubbles ? 'No, it must wait' : 'Yes',
        why: 'The load reads memory in MEM, so r1 does not exist until that stage ends.',
      },
    ),
    cycle(
      1,
      4,
      'add waits in ID, and sub waits behind it. Nothing enters EX: that empty slot is a bubble.',
    ),
    cycle(
      1,
      5,
      'r1 is ready and is forwarded, so add moves into EX. The bubble travels on ahead of it.',
    ),
    cycle(
      1,
      loadUse.cycles,
      `Skip ahead: ${loadUse.cycles} cycles, one more than before. Placing the independent or after the load, as in the first run, fills the slot.`,
    ),
    cycle(
      2,
      3,
      'beq has only been decoded, so nobody knows yet whether it jumps. The pipeline fetches the next instruction anyway.',
    ),
    cycle(
      2,
      4,
      'beq computes its outcome in EX: taken, to L. By now two instructions have been fetched behind it.',
      {
        question: 'What happens to sub and or?',
        options: ['They finish', 'They are thrown away'],
        answer: branch.flushed ? 'They are thrown away' : 'They finish',
        why: 'They are on the path the program did not take. They have written nothing, so dropping them is safe.',
      },
    ),
    cycle(
      2,
      5,
      'Both are flushed, and fetching restarts at L. Two cycles of work are lost.',
    ),
    cycle(
      2,
      branch.cycles,
      `Skip ahead: ${branch.completed} instructions finish in ${branch.cycles} cycles. Guessing the branch correctly would have saved ${branch.flushed}.`,
    ),
  ],
};

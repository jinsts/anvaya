// A second scene: four reads from one DRAM bank with an open-row policy. The
// kind and cost of every access come from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { dramAccesses, type DramTiming } from './devices';

const [ROWS, COLUMNS] = [3, 6];
const TIMING: DramTiming = { cas: 4, rcd: 4, rp: 4 };
export const SEQUENCE = [0, 0, 2, 0];
const PICKED = [1, 2, 4, 3];
export const accesses = dramAccesses(SEQUENCE, TIMING);
const decks: Deck[] = [
  {
    id: 'bank',
    x: 0,
    y: 0,
    cols: COLUMNS,
    rows: ROWS,
    label: 'Bank: rows of cells',
    tone: 'blue',
  },
  {
    id: 'amps',
    x: 0,
    y: ROWS + 2.2,
    cols: COLUMNS,
    label: 'Sense amplifiers: the open row',
    tone: 'amber',
  },
];
const TONES = ['teal', 'violet', 'rose'] as const;

function frame(
  chapter: number,
  text: string,
  spent: number,
  open: number | null,
  column?: number,
  ask?: Frame['ask'],
): Frame {
  const cell = (row: number, col: number): Block => ({
    id: `cell ${row} ${col}`,
    deck: 'bank',
    col,
    row,
    label: '',
    tone: TONES[row]!,
    state: row === open ? 'muted' : undefined,
  });
  return {
    chapter,
    text,
    decks,
    blocks: [
      ...Array.from({ length: ROWS * COLUMNS }, (_, i) =>
        cell(Math.floor(i / COLUMNS), i % COLUMNS),
      ),
      ...(open === null
        ? []
        : Array.from({ length: COLUMNS }, (_, col): Block => ({
            id: `amp ${col}`,
            deck: 'amps',
            col,
            label: `r${open}`,
            tone: TONES[open]!,
            state: col === column ? 'active' : undefined,
          }))),
    ],
    stats: {
      'open row': open === null ? 'none' : `r${open}`,
      'time units': spent,
    },
    ask,
  };
}
const total = (n: number) =>
  accesses.slice(0, n).reduce((sum, a) => sum + a.cycles, 0);
const { cas, rcd, rp } = TIMING;

export const dramScene: Scene = {
  title: 'One bank, one open row',
  note: `The tested model with illustrative timings: closing a row, opening one and reading a column take ${rp} units each.`,
  chapters: ['Open a row', 'Row hit', 'Row conflict'],
  frames: [
    frame(
      0,
      'A bank stores bits in rows of tiny capacitors. Nothing can be read from the cells directly.',
      0,
      null,
    ),
    frame(
      0,
      'To read anything in row 0, the bank first copies the whole row into its sense amplifiers.',
      rcd,
      0,
    ),
    frame(
      0,
      `Then it reads the one column that was asked for: ${accesses[0]!.cycles} units in all.`,
      total(1),
      0,
      PICKED[0],
    ),
    frame(
      1,
      `A second read from the same row finds it open. Only the column step remains: ${accesses[1]!.cycles} units.`,
      total(2),
      0,
      PICKED[1],
      {
        question:
          'The next read is in row 2. Cheaper, the same as the first, or dearer?',
        options: ['Cheaper', 'The same', 'Dearer'],
        answer:
          accesses[2]!.cycles > accesses[0]!.cycles
            ? 'Dearer'
            : accesses[2]!.cycles === accesses[0]!.cycles
              ? 'The same'
              : 'Cheaper',
        why: 'The amplifiers still hold row 0, and it has to be closed before another row can open.',
      },
    ),
    frame(
      2,
      'Row 0 is closed first. This is the precharge step.',
      total(2) + rp,
      null,
    ),
    frame(
      2,
      'Now row 2 is copied into the amplifiers.',
      total(2) + rp + rcd,
      2,
    ),
    frame(
      2,
      `And its column is read: ${accesses[2]!.cycles} units for one access, ${accesses[2]!.cycles / cas} times a row hit.`,
      total(3),
      2,
      PICKED[2],
    ),
    frame(
      2,
      `Going back to row 0 costs the same again. ${SEQUENCE.length} reads took ${total(4)} units; in one open row they would have taken ${rcd + SEQUENCE.length * cas}.`,
      total(4),
      0,
      PICKED[3],
    ),
  ],
};

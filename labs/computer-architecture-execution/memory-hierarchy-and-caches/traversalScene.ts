// A second scene: the first eight reads of a matrix walked by rows and by
// columns. The line of every element comes from the tested traversal.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { linesTouched, traversal } from './traversal';

const [ROWS, COLUMNS, SIZE, LINE] = [4, 8, 4, 16];
export const READS = 8;
const TONES = ['blue', 'violet', 'teal', 'amber'] as const;
// One deck per row, spaced so that no cube hides the number behind it.
const decks = Array.from({ length: ROWS }, (_, row): Deck => ({
  id: `row ${row}`,
  x: 0,
  y: row * 1.9,
  cols: COLUMNS,
  label: row === ROWS - 1 ? 'Matrix, one strip per row' : undefined,
  tone: TONES[row]!,
}));
const all = traversal(ROWS, COLUMNS, SIZE, LINE, 'rows');

function walk(chapter: number, order: 'rows' | 'columns') {
  const visits = traversal(ROWS, COLUMNS, SIZE, LINE, order);
  return (done: number, text: string, ask?: Frame['ask']): Frame => {
    const seen = visits.slice(0, done);
    const cached = new Set(seen.map((v) => v.line));
    const blocks = all
      .filter((e) => cached.has(e.line))
      .map((e): Block => {
        const i = seen.findIndex(
          (v) => v.row === e.row && v.column === e.column,
        );
        return {
          id: `element ${chapter} ${e.row} ${e.column}`,
          deck: `row ${e.row}`,
          col: e.column,
          label: i < 0 ? '' : String(i + 1),
          tone: TONES[e.row]!,
          state: i < 0 ? 'muted' : i === done - 1 ? 'active' : undefined,
        };
      });
    return {
      chapter,
      text,
      decks,
      blocks,
      stats: { reads: done, 'lines fetched': linesTouched(visits, done) },
      ask,
    };
  };
}
const rows = walk(0, 'rows');
const columns = walk(1, 'columns');
const touched = (order: 'rows' | 'columns') =>
  linesTouched(traversal(ROWS, COLUMNS, SIZE, LINE, order), READS);

export const traversalScene: Scene = {
  title: 'One matrix, two walks',
  note: 'A 4 × 8 matrix of 4-byte values with 16-byte lines. Numbers are reads in order; faded cubes were fetched but not used yet.',
  chapters: ['Row by row', 'Column by column'],
  frames: [
    rows(
      1,
      'The first read misses. Its whole line comes in: four neighbors, three of them not asked for yet.',
    ),
    rows(2, 'The next element in the row is already there.'),
    rows(4, 'So are the two after it. One fetch has served four reads.'),
    rows(5, 'The fifth read starts the next line.'),
    rows(
      READS,
      `The whole first row: ${READS} reads, ${touched('rows')} lines, every fetched byte used.`,
      {
        question: `Now ${READS} reads going down the columns instead. How many lines?`,
        options: ['2', '4', '8'],
        answer: String(touched('columns')),
        why: 'Each step down lands in another line, so the first column alone needs one line per row.',
      },
    ),
    columns(
      1,
      'Down the first column. The first read fetches a line, as before.',
    ),
    columns(
      2,
      'But the next element down is in a different line. Another miss.',
    ),
    columns(
      4,
      'Four reads, four fetches. Three quarters of what came in is still unused.',
    ),
    columns(
      5,
      'The second column can use those lines, if they are still in the cache.',
    ),
    columns(
      READS,
      `The same number of reads fetched ${touched('columns')} lines instead of ${touched('rows')}. With many more rows, the early lines would be gone before the walk came back.`,
    ),
  ],
};

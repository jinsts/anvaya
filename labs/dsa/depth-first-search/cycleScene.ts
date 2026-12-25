// The lesson's second scene: one more edge, and the search meets a vertex that
// is still open. Replayed from the tested model.
import type { Scene } from '../../../src/lib/scene';
import { CYCLE_EDGE, LESSON_EDGES, LESSON_N, dfs, digraph } from './model';
import { searchFrame, until } from './scene';

const edges = [...LESSON_EDGES, CYCLE_EDGE];
export const run = dfs(digraph(LESSON_N, edges));
const frame = (
  chapter: number,
  count: number,
  text: string,
  look?: Parameters<typeof searchFrame>[5],
) => searchFrame(run, edges, chapter, count, text, look);

export const scene: Scene = {
  title: 'Meeting an open visit',
  note: 'The tested model, with the edge 5 → 2 added. Amber vertices are grey: their visits are still open. Red ones are on the cycle.',
  chapters: ['As before', 'The way round'],
  frames: [
    frame(0, until(run, 'enter', 1), 'The search enters 0 and 1, as before.'),
    frame(0, until(run, 'enter', 3), 'Then 3.'),
    frame(
      0,
      until(run, 'enter', 5),
      'And 5. This time its list is not empty: it holds 2.',
    ),
    frame(
      1,
      until(run, 'enter', 2),
      '2 is white, so its visit opens on top of the others.',
      {
        ask: {
          question: 'The first edge from 2 goes to 3. What does the search do?',
          options: ['Skip it, as before', 'Visit 3 again', 'Report a cycle'],
          answer: 'Report a cycle',
          why: 'Before, 3 was finished. Now its visit is still open, further down the stack.',
        },
      },
    ),
    frame(
      1,
      run.events.length,
      '3 is grey. The open visits already lead from 3 to 2, and this edge leads back.',
    ),
    frame(
      1,
      run.events.length,
      `3 needs 2, 2 needs 5 and 5 needs 3: ${[...run.cycle!, run.cycle![0]].join(' → ')}. No order puts each before the next, so the search stops.`,
      { cycle: run.cycle! },
    ),
  ],
};

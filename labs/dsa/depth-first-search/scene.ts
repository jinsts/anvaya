// The lesson's first scene: the full search of the course graph, replayed from
// the tested model's events, then its finish order reversed.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import {
  drawGraph,
  graphDeck,
  type Places,
} from '../breadth-first-search/graphView';
import { LESSON_EDGES, LESSON_N, dfs, digraph, type Dfs } from './model';

export const PLACES: Places = [
  [-2.9, 3.1],
  [-1.1, 1.6],
  [-1.1, 4],
  [0.9, 2.2],
  [0.9, 5.1],
  [2.8, 3.5],
  [-0.9, 6],
];
type Edges = readonly (readonly [number, number])[];

/** Which visits are open and which have finished after `count` events. */
export function stateAfter(run: Dfs, count: number) {
  const open: number[] = [];
  const finished: number[] = [];
  for (const event of run.events.slice(0, count)) {
    if (event.kind === 'enter') open.push(event.vertex);
    if (event.kind === 'finish') finished.push(open.pop()!);
  }
  return { open, finished };
}

export function searchFrame(
  run: Dfs,
  edges: Edges,
  chapter: number,
  count: number,
  text: string,
  look: {
    ask?: Frame['ask'];
    reversed?: boolean;
    cycle?: readonly number[];
  } = {},
): Frame {
  const { open, finished } = stateAfter(run, count);
  const last = run.events[count - 1]!;
  const { cycle, reversed } = look;
  const active = (v: number) =>
    cycle ? cycle.includes(v) : !reversed && v === last.vertex;
  const tone = (v: number) =>
    cycle?.includes(v)
      ? 'rose'
      : finished.includes(v)
        ? 'green'
        : open.includes(v)
          ? 'amber'
          : 'blue';
  const drawn = drawGraph(
    PLACES,
    edges,
    (v) => ({ tone: tone(v), state: active(v) ? 'active' : undefined }),
    {
      directed: true,
      edge: (a, b) =>
        (
          cycle
            ? cycle.some(
                (v, i) => v === a && cycle[(i + 1) % cycle.length] === b,
              )
            : (last.from === a && last.vertex === b) ||
              (open.includes(b) && run.parent[b] === a)
        )
          ? 'active'
          : undefined,
    },
  );
  const list = reversed ? [...finished].reverse() : finished;
  return {
    chapter,
    text,
    ask: look.ask,
    decks: [
      graphDeck,
      {
        id: 'stack',
        x: 8.2,
        y: 3,
        cols: 1,
        label: 'Open visits',
        tone: 'amber',
      },
      {
        id: 'finished',
        x: 0,
        y: 8.7,
        cols: LESSON_N,
        label: reversed ? 'Reversed: every edge points forward' : 'Finished',
        tone: 'green',
      },
    ],
    blocks: [
      ...drawn.blocks,
      ...open.map((v, z): Block => ({
        id: `visit ${v}`,
        deck: 'stack',
        col: 0,
        z,
        label: String(v),
        tone: tone(v),
        state: active(v) ? 'active' : undefined,
      })),
      ...list.map((v, col): Block => ({
        id: `finished ${v}`,
        deck: 'finished',
        col,
        label: String(v),
        tone: 'green',
        state: !reversed && v === last.vertex ? 'active' : undefined,
      })),
    ],
    edges: drawn.edges,
    stats: {
      entered: run.preorder.filter(
        (v) => open.includes(v) || finished.includes(v),
      ).length,
      open: open.length,
      finished: finished.length,
    },
  };
}

export const run = dfs(digraph(LESSON_N, LESSON_EDGES));
/** The number of events up to and including the one that matches. */
export const until = (
  search: Dfs,
  kind: Dfs['events'][number]['kind'],
  vertex: number,
  from?: number,
) =>
  1 +
  search.events.findIndex(
    (e) =>
      e.kind === kind &&
      e.vertex === vertex &&
      (from === undefined || e.from === from),
  );
const frame = (
  chapter: number,
  count: number,
  text: string,
  look?: Parameters<typeof searchFrame>[5],
) => searchFrame(run, LESSON_EDGES, chapter, count, text, look);

export const scene: Scene = {
  title: 'Go deep, then back up',
  note: 'The tested model. White vertices are drawn in blue, grey ones (open) in amber and black ones (finished) in green. The top of the stack is the visit running now.',
  chapters: ['Down from 0', 'Back up', 'The other branch', 'The order'],
  frames: [
    frame(
      0,
      until(run, 'enter', 0),
      'The visit to 0 opens. Its list holds 1 and 2.',
    ),
    frame(
      0,
      until(run, 'enter', 1),
      '1 is white, so visit it at once. 2 has to wait until that visit is over.',
    ),
    frame(0, until(run, 'enter', 3), '1 leads to 3.'),
    frame(
      0,
      until(run, 'enter', 5),
      '3 leads to 5. Four visits are open, one path from 0, and it gets no deeper.',
      {
        ask: {
          question:
            'Nothing depends on 5, so its list is empty. What happens next?',
          options: ['5 finishes', '0 goes on to 2'],
          answer: '5 finishes',
          why: 'The visit on top of the stack ends first. 0 is still waiting for its first neighbour’s visit.',
        },
      },
    ),
    frame(
      1,
      until(run, 'finish', 5),
      '5 finishes: the first course on the list is one nothing depends on.',
    ),
    frame(
      1,
      until(run, 'finish', 1),
      '3 has no other edge and finishes, and then 1.',
    ),
    frame(
      2,
      until(run, 'enter', 2),
      'Back in 0, the next neighbour is 2, still white.',
    ),
    frame(
      2,
      until(run, 'skip', 3, 2),
      '2 leads to 3, which is black: it is on the list already, so skip it.',
    ),
    frame(
      2,
      until(run, 'enter', 4),
      '2 also leads to 4. Its one edge goes to 5, which is black too.',
    ),
    frame(
      2,
      until(run, 'finish', 0),
      'So 4 finishes, then 2, then 0. The stack is empty.',
    ),
    frame(
      3,
      until(run, 'enter', 6),
      'Nothing pointed to 6, so it is still white. The full search starts again there.',
      {
        ask: {
          question:
            'Its edge to 4 is skipped. Where does 6 go in a valid course order?',
          options: ['After 0', 'Before 4', 'Last'],
          answer: 'Before 4',
          why: '6 is a prerequisite of 4, and that edge is the only one it has.',
        },
      },
    ),
    frame(
      3,
      until(run, 'finish', 6),
      '6 finishes last. Every edge now goes from a later finish to an earlier one.',
    ),
    frame(
      3,
      run.events.length,
      'Reverse the list, and every course comes after its prerequisites.',
      { reversed: true },
    ),
  ],
};

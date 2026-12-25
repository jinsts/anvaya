// The lesson's first scene: the search from 0, one dequeued vertex per frame,
// then the shortest path read back from the parents. All from the tested model.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { drawGraph, graphDeck, type Places } from './graphView';
import {
  LESSON_EDGES,
  LESSON_N,
  adjacencyLists,
  bfs,
  pathTo,
  type Bfs,
} from './model';

export const PLACES: Places = [
  [-2.9, 3.5],
  [-1.4, 1.9],
  [-1.4, 5.1],
  [0.3, 3.5],
  [1.9, 1.9],
  [1.9, 5.1],
  [0.3, 6],
  [3.1, 3.5],
];
export const graph = adjacencyLists(LESSON_N, LESSON_EDGES);

/** The search after `step` vertices have been dequeued. */
export function searchFrame(
  run: Bfs,
  sources: readonly number[],
  chapter: number,
  step: number,
  text: string,
  look: { ask?: Frame['ask']; path?: readonly number[] } = {},
): Frame {
  const visited = run.order.slice(0, step);
  const now = visited.at(-1);
  const queue = step === 0 ? sources : run.steps[step - 1]!.queue;
  const fresh = step === 0 ? [] : run.steps[step - 1]!.discovered;
  const seen = [...visited, ...queue];
  const { path } = look;
  const onPath = (a: number, b: number) =>
    path!.includes(a) &&
    path!.includes(b) &&
    Math.abs(path!.indexOf(a) - path!.indexOf(b)) === 1;
  const drawn = drawGraph(
    PLACES,
    LESSON_EDGES,
    (v) => ({
      tone: visited.includes(v)
        ? 'green'
        : queue.includes(v)
          ? 'amber'
          : 'blue',
      state: (path ? path.includes(v) : v === now) ? 'active' : undefined,
    }),
    {
      edge: (a, b) =>
        (
          path
            ? onPath(a, b)
            : (run.parent[b] === a && seen.includes(b)) ||
              (run.parent[a] === b && seen.includes(a))
        )
          ? 'active'
          : undefined,
    },
  );
  const at = (d: number) =>
    seen
      .filter((v) => run.distance[v] === d)
      .sort((a, b) => a - b)
      .join(' ') || '–';
  const far = Math.max(...run.distance.map((d) => d ?? 0));
  return {
    chapter,
    text,
    ask: look.ask,
    decks: [
      graphDeck,
      {
        id: 'queue',
        x: 2.6,
        y: 8.2,
        cols: 4,
        label: 'Queue',
        tone: 'amber',
      },
    ],
    blocks: [
      ...drawn.blocks,
      ...queue.map((v, col): Block => ({
        id: `waiting ${v}`,
        deck: 'queue',
        col,
        label: String(v),
        tone: 'amber',
        state: fresh.includes(v) ? 'active' : undefined,
      })),
    ],
    edges: drawn.edges,
    stats: Object.fromEntries(
      Array.from({ length: far + 1 }, (_, d) => [`distance ${d}`, at(d)]),
    ),
  };
}

export const run = bfs(graph, 0);
export const path = pathTo(run, 5)!;
const frame = (
  chapter: number,
  step: number,
  text: string,
  look?: Parameters<typeof searchFrame>[5],
) => searchFrame(run, [0], chapter, step, text, look);

export const scene: Scene = {
  title: 'Nearest first',
  note: 'The tested model, with each list scanned in the order shown above. Amber vertices have been seen and wait in the queue, whose front is on the left; green ones have been scanned. A heavy edge is a parent link.',
  chapters: [
    'Out from 0',
    'Two edges away',
    'Three edges away',
    'The way back',
  ],
  frames: [
    frame(0, 0, '0 waits in the queue, marked as seen at distance 0.'),
    frame(
      0,
      1,
      'Take 0. Its neighbours 1 and 2 are new: mark them at distance 1, note 0 as their parent and queue them.',
    ),
    frame(1, 2, 'Take 1. Its list holds 0, already seen, and 3, which is new.'),
    frame(
      1,
      3,
      'Take 2. It also leads to 3, but 3 is marked already and is not queued again. Only 6 is new.',
    ),
    frame(2, 4, 'Take 3. It finds 4, which queues up behind 6.', {
      ask: {
        question: 'Both 6 and 4 lead to 5. Which one finds it?',
        options: ['4', '6'],
        answer: '6',
        why: '6 was queued first, because it is nearer to 0.',
      },
    }),
    frame(2, 5, 'Take 6. It finds 5, at distance 3.'),
    frame(
      2,
      6,
      'Take 4. Both of its neighbours, 3 and 5, are marked: nothing new.',
    ),
    frame(
      2,
      7,
      'Take 5. The queue is empty and the search is over. 7 was never seen, so no path leads to it.',
    ),
    frame(
      3,
      7,
      `Follow parents back from 5: 6, then 2, then 0. Reversed, that is a shortest path, ${path.join(' → ')}.`,
      { path },
    ),
  ],
};

// The lesson's third scene: what the queue holds when vertices are marked only
// as they leave it. The steps repeat the model's rule, and the tests check
// them against the model's own list of enqueues.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { drawGraph, graphDeck } from './graphView';
import { LESSON_EDGES, bfsMarkOnDequeue } from './model';
import { PLACES, graph } from './scene';

export const late = bfsMarkOnDequeue(graph, 0);
interface Moment {
  vertex: number;
  /** Taken out already marked, so not scanned again. */
  skipped: boolean;
  done: number[];
  /** Positions in the model's list of enqueues, front first. */
  waiting: number[];
}
export const moments: Moment[] = [];
{
  const done: number[] = [];
  let queued = 1;
  late.queued.forEach((vertex, head) => {
    const skipped = done.includes(vertex);
    if (!skipped) {
      done.push(vertex);
      queued += graph.adj[vertex]!.filter((w) => !done.includes(w)).length;
    }
    moments.push({
      vertex,
      skipped,
      done: [...done],
      waiting: Array.from(
        { length: queued - head - 1 },
        (_, i) => head + 1 + i,
      ),
    });
  });
}

function frame(
  chapter: number,
  step: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { vertex, done, waiting } = moments[step]!;
  const values = waiting.map((i) => late.queued[i]!);
  const copy = (i: number) => late.queued.indexOf(late.queued[i]!) < i;
  const drawn = drawGraph(PLACES, LESSON_EDGES, (v) => ({
    tone: done.includes(v) ? 'green' : values.includes(v) ? 'amber' : 'blue',
    state: v === vertex ? 'active' : undefined,
  }));
  return {
    chapter,
    text,
    ask,
    decks: [
      graphDeck,
      { id: 'queue', x: 2.6, y: 8.2, cols: 4, label: 'Queue', tone: 'amber' },
    ],
    blocks: [
      ...drawn.blocks,
      ...waiting.map((i, col): Block => ({
        id: `entry ${i}`,
        deck: 'queue',
        col,
        label: String(late.queued[i]),
        tone: copy(i) ? 'rose' : 'amber',
      })),
    ],
    edges: drawn.edges,
    stats: {
      'entries so far': step + 1 + waiting.length,
      'vertices scanned': done.length,
    },
  };
}

export const scene: Scene = {
  title: 'Marked too late',
  note: 'The tested model of the mistake: a vertex is marked only when it leaves the queue. Green vertices are marked. A red entry is a copy the search did not need.',
  chapters: ['3 joins twice', '5 joins twice'],
  frames: [
    frame(0, 0, '0 leaves the queue and is marked. 1 and 2 join it, unmarked.'),
    frame(0, 1, '1 is marked and adds 3. Nothing records that 3 is waiting.', {
      question: '2 is next, and it also leads to 3. What happens?',
      options: ['3 is skipped', '3 joins the queue again'],
      answer: '3 joins the queue again',
      why: '3 will be marked only when it leaves the queue, and it has not left yet.',
    }),
    frame(0, 2, '2 adds 3 a second time, then 6.'),
    frame(0, 3, 'The first 3 leaves, is marked, and adds 4.'),
    frame(
      0,
      4,
      'The second 3 comes out already marked. It is thrown away: its place in the queue was wasted.',
    ),
    frame(1, 5, '6 adds 5.'),
    frame(1, 6, '4 adds 5 again.'),
    frame(
      1,
      8,
      `${late.enqueues} entries for ${late.order.length} vertices. Marking a vertex as it joins the queue lets each in once.`,
    ),
  ],
};

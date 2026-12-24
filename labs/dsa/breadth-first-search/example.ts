import {
  LESSON_EDGES,
  LESSON_N,
  adjacencyLists,
  bfs,
  bfsMarkOnDequeue,
  pathTo,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function breadthFirstSearchExample(): string {
  const graph = adjacencyLists(LESSON_N, LESSON_EDGES);
  const run = bfs(graph, 0);
  const late = bfsMarkOnDequeue(graph, 0);
  const show = (v: number | null) => (v === null ? '–' : String(v));
  return [
    `${LESSON_N} vertices, ${LESSON_EDGES.length} edges: ${graph.adj
      .map((list, v) => `${v}:[${list.join(',')}]`)
      .join(' ')}`,
    `bfs from 0 visits ${run.order.join(' ')}`,
    `distance ${run.distance.map(show).join(' ')}`,
    `parent   ${run.parent.map(show).join(' ')}`,
    `shortest path to 5: ${pathTo(run, 5)!.join(' → ')}; to 7: ${pathTo(run, 7) ?? 'unreachable'}`,
    `${run.scanned} list entries scanned, ${run.enqueues} enqueues; marking on dequeue instead: ${late.enqueues} enqueues`,
  ].join('\n');
}

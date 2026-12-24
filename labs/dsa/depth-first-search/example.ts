import {
  CYCLE_EDGE,
  LESSON_EDGES,
  LESSON_N,
  dfs,
  digraph,
  topologicalOrder,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function depthFirstSearchExample(): string {
  const graph = digraph(LESSON_N, LESSON_EDGES);
  const run = dfs(graph);
  const { order } = topologicalOrder(graph);
  const cyclic = dfs(digraph(LESSON_N, [...LESSON_EDGES, CYCLE_EDGE]));
  const found = cyclic.events.at(-1)!;
  const cycle = cyclic.cycle!;
  return [
    `${LESSON_N} courses, ${LESSON_EDGES.length} prerequisite edges: ${graph.adj
      .map((list, v) => `${v}:[${list.join(',')}]`)
      .join(' ')}`,
    `enter order (preorder): ${run.preorder.join(' ')}`,
    `finish order (postorder): ${run.postorder.join(' ')}`,
    `topological order (reverse postorder): ${order!.join(' ')}`,
    `deepest path of open calls: ${run.maxDepth}`,
    `add ${CYCLE_EDGE[0]} → ${CYCLE_EDGE[1]}: scanning ${found.from} reaches grey ${found.vertex}, cycle ${[...cycle, cycle[0]].join(' → ')}, no order exists`,
  ].join('\n');
}

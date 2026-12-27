/**
 * Graphs and breadth-first search: adjacency lists, a queue that visits
 * vertices in order of distance, and parent links that rebuild a shortest
 * path.
 *
 * Assumptions: vertices are the integers 0 … n − 1 and edges are undirected
 * and unweighted, so a path's length is its number of edges. Each edge is
 * appended to both endpoints' adjacency lists in the order the edges are
 * given, and the search scans each list in that order, so the visit order is
 * determined by the input. A vertex is marked as seen when it is enqueued, as
 * in Open Data Structures' `bfs`, so it enters the queue at most once. Costs
 * count queue operations and adjacency-list entries scanned.
 */

export type Edge = readonly [number, number];

export interface Graph {
  readonly n: number;
  readonly adj: readonly (readonly number[])[];
}

/** The lesson's graph: eight vertices, with 7 alone. */
export const LESSON_N = 8;
export const LESSON_EDGES: readonly Edge[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [2, 6],
  [3, 4],
  [6, 5],
  [4, 5],
];

function checkVertex(v: unknown, n: number, what: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= n)
    throw new RangeError(`${what} must be an integer from 0 to ${n - 1}`);
  return v;
}

export function adjacencyLists(n: number, edges: readonly Edge[]): Graph {
  if (!Number.isInteger(n) || n < 0)
    throw new RangeError('n must be a non-negative integer');
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    checkVertex(a, n, 'An edge endpoint');
    checkVertex(b, n, 'An edge endpoint');
    adj[a]!.push(b);
    if (a !== b) adj[b]!.push(a);
  }
  return { n, adj };
}

/** The n × n matrix of the same graph: 1 where an edge joins two vertices. */
export function adjacencyMatrix(graph: Graph): number[][] {
  const m = Array.from({ length: graph.n }, () =>
    Array<number>(graph.n).fill(0),
  );
  graph.adj.forEach((list, a) => {
    for (const b of list) m[a]![b] = 1;
  });
  return m;
}

export interface BfsStep {
  readonly visited: number;
  /** Vertices first seen while scanning `visited`'s list, in that order. */
  readonly discovered: number[];
  /** The queue, front first, after the scan. */
  readonly queue: number[];
}

export interface Bfs {
  readonly order: number[];
  readonly distance: (number | null)[];
  readonly parent: (number | null)[];
  readonly steps: BfsStep[];
  /** Adjacency-list entries scanned in all. */
  readonly scanned: number;
  readonly enqueues: number;
  readonly maxQueue: number;
}

/** Breadth-first search from one or more sources, all at distance 0. */
export function bfs(graph: Graph, sources: number | readonly number[]): Bfs {
  const starts = typeof sources === 'number' ? [sources] : [...sources];
  if (graph.n === 0 || starts.length === 0)
    throw new RangeError('A search needs at least one source vertex');
  const distance: (number | null)[] = Array(graph.n).fill(null);
  const parent: (number | null)[] = Array(graph.n).fill(null);
  const queue: number[] = [];
  for (const s of starts) {
    checkVertex(s, graph.n, 'A source');
    if (distance[s] === null) {
      distance[s] = 0;
      queue.push(s);
    }
  }
  const order: number[] = [];
  const steps: BfsStep[] = [];
  let scanned = 0;
  let maxQueue = queue.length;
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head]!;
    order.push(v);
    const discovered: number[] = [];
    for (const w of graph.adj[v]!) {
      scanned++;
      if (distance[w] === null) {
        distance[w] = distance[v]! + 1;
        parent[w] = v;
        queue.push(w);
        discovered.push(w);
      }
    }
    maxQueue = Math.max(maxQueue, queue.length - head - 1);
    steps.push({ visited: v, discovered, queue: queue.slice(head + 1) });
  }
  return {
    order,
    distance,
    parent,
    steps,
    scanned,
    enqueues: queue.length,
    maxQueue,
  };
}

/** Follow parent links back from `target`; null if it was not reached. */
export function pathTo(result: Bfs, target: number): number[] | null {
  checkVertex(target, result.distance.length, 'A target');
  if (result.distance[target] === null) return null;
  const path: number[] = [];
  for (let v: number | null = target; v !== null; v = result.parent[v]!)
    path.push(v);
  return path.reverse();
}

/**
 * The mistake the lesson warns about: mark a vertex only when it is taken
 * from the queue. A vertex can then be enqueued once per edge that reaches
 * it before it is dequeued.
 */
export function bfsMarkOnDequeue(
  graph: Graph,
  source: number,
): { order: number[]; queued: number[]; enqueues: number; maxQueue: number } {
  checkVertex(source, graph.n, 'A source');
  const done: boolean[] = Array(graph.n).fill(false);
  const queue: number[] = [source];
  const order: number[] = [];
  let maxQueue = 1;
  for (let head = 0; head < queue.length; head++) {
    const v = queue[head]!;
    if (done[v]) continue;
    done[v] = true;
    order.push(v);
    for (const w of graph.adj[v]!) if (!done[w]) queue.push(w);
    maxQueue = Math.max(maxQueue, queue.length - head - 1);
  }
  return { order, queued: queue, enqueues: queue.length, maxQueue };
}

/** Every pair of the n vertices joined by one edge. */
export function completeGraph(n: number): Graph {
  const edges: Edge[] = [];
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) edges.push([a, b]);
  return adjacencyLists(n, edges);
}

/** The lab contract: distances and parents from one source. */
export function bfsRun(
  n: number,
  edges: readonly Edge[],
  source: number,
): {
  order: number[];
  distance: (number | null)[];
  parent: (number | null)[];
} {
  const graph = adjacencyLists(n, edges);
  checkVertex(source, n, 'A source');
  const { order, distance, parent } = bfs(graph, source);
  return { order, distance, parent };
}

/**
 * Depth-first search and topological order on a directed graph.
 *
 * Assumptions: vertices are the integers 0 … n − 1 and each edge [a, b] goes
 * from a to b; it is appended to a's adjacency list in the order the edges
 * are given, and every list is scanned in that order. A full search starts
 * from each vertex still white, in increasing order. Colours follow Open
 * Data Structures: white (not yet reached), grey (on the current path, its
 * call still running) and black (finished). An edge to a grey vertex closes
 * a cycle. Reverse postorder, the order in which vertices finish reversed,
 * is a topological order when there is no cycle, as Algorithms, 4th Edition
 * section 4.2 states.
 */

export type Edge = readonly [number, number];

export interface Digraph {
  readonly n: number;
  readonly adj: readonly (readonly number[])[];
}

/** The lesson's graph: courses, each edge from a prerequisite to a course that needs it. */
export const LESSON_N = 7;
export const LESSON_EDGES: readonly Edge[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 5],
  [4, 5],
  [6, 4],
];
/** One more edge that makes 2 depend, through 3 and 5, on itself. */
export const CYCLE_EDGE: Edge = [5, 2];

function checkVertex(v: unknown, n: number, what: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= n)
    throw new RangeError(`${what} must be an integer from 0 to ${n - 1}`);
  return v;
}

export function digraph(n: number, edges: readonly Edge[]): Digraph {
  if (!Number.isInteger(n) || n < 0)
    throw new RangeError('n must be a non-negative integer');
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    checkVertex(a, n, 'An edge endpoint');
    checkVertex(b, n, 'An edge endpoint');
    adj[a]!.push(b);
  }
  return { n, adj };
}

export type Colour = 'white' | 'grey' | 'black';

export interface DfsEvent {
  readonly kind: 'enter' | 'finish' | 'skip' | 'cycle';
  readonly vertex: number;
  /** For skip and cycle: the vertex whose list held the edge. */
  readonly from?: number;
  /** Depth of the call stack after the event. */
  readonly depth: number;
}

export interface Dfs {
  readonly preorder: number[];
  readonly postorder: number[];
  readonly parent: (number | null)[];
  readonly colour: Colour[];
  readonly events: DfsEvent[];
  /** The first cycle found, from the grey vertex back round to it, or null. */
  readonly cycle: number[] | null;
  readonly maxDepth: number;
  /** Adjacency-list entries scanned. */
  readonly scanned: number;
}

function cycleFrom(parent: (number | null)[], from: number, to: number) {
  const path: number[] = [];
  for (let v: number | null = from; v !== to; v = parent[v]!) path.push(v!);
  path.push(to);
  return path.reverse();
}

/**
 * Recursive depth-first search over the whole graph. It stops at the first
 * edge that reaches a grey vertex.
 */
export function dfs(graph: Digraph): Dfs {
  const colour: Colour[] = Array(graph.n).fill('white');
  const parent: (number | null)[] = Array(graph.n).fill(null);
  const preorder: number[] = [];
  const postorder: number[] = [];
  const events: DfsEvent[] = [];
  let cycle: number[] | null = null;
  let depth = 0;
  let maxDepth = 0;
  let scanned = 0;

  const visit = (v: number): void => {
    colour[v] = 'grey';
    depth++;
    maxDepth = Math.max(maxDepth, depth);
    preorder.push(v);
    events.push({ kind: 'enter', vertex: v, depth });
    for (const w of graph.adj[v]!) {
      if (cycle) return;
      scanned++;
      if (colour[w] === 'white') {
        parent[w] = v;
        visit(w);
      } else if (colour[w] === 'grey') {
        cycle = cycleFrom(parent, v, w);
        events.push({ kind: 'cycle', vertex: w, from: v, depth });
        return;
      } else {
        events.push({ kind: 'skip', vertex: w, from: v, depth });
      }
    }
    if (cycle) return;
    colour[v] = 'black';
    postorder.push(v);
    depth--;
    events.push({ kind: 'finish', vertex: v, depth });
  };

  for (let s = 0; s < graph.n && !cycle; s++)
    if (colour[s] === 'white') visit(s);
  return {
    preorder,
    postorder,
    parent,
    colour,
    events,
    cycle,
    maxDepth,
    scanned,
  };
}

/**
 * The same search with an explicit stack of frames, each a vertex and the
 * position reached in its list, so a long path cannot overflow the call
 * stack. It enters, finishes and detects cycles in exactly the recursive
 * order.
 */
export function dfsExplicit(graph: Digraph): Omit<Dfs, 'events'> {
  const colour: Colour[] = Array(graph.n).fill('white');
  const parent: (number | null)[] = Array(graph.n).fill(null);
  const preorder: number[] = [];
  const postorder: number[] = [];
  let cycle: number[] | null = null;
  let maxDepth = 0;
  let scanned = 0;
  const stack: { v: number; next: number }[] = [];
  const enter = (v: number) => {
    colour[v] = 'grey';
    preorder.push(v);
    stack.push({ v, next: 0 });
    maxDepth = Math.max(maxDepth, stack.length);
  };
  for (let s = 0; s < graph.n && !cycle; s++) {
    if (colour[s] !== 'white') continue;
    enter(s);
    while (stack.length > 0 && !cycle) {
      const top = stack.at(-1)!;
      const list = graph.adj[top.v]!;
      if (top.next === list.length) {
        stack.pop();
        colour[top.v] = 'black';
        postorder.push(top.v);
        continue;
      }
      const w = list[top.next++]!;
      scanned++;
      if (colour[w] === 'white') {
        parent[w] = top.v;
        enter(w);
      } else if (colour[w] === 'grey') {
        cycle = cycleFrom(parent, top.v, w);
      }
    }
  }
  return { preorder, postorder, parent, colour, cycle, maxDepth, scanned };
}

/**
 * Open Data Structures' `dfs2`: pop a vertex, and if it is white, colour it
 * and push all its neighbours. It reaches the same vertices, but in an order
 * that need not match the recursive one, and it never learns when a vertex
 * finishes.
 */
export function dfsPushAll(graph: Digraph, source: number): number[] {
  checkVertex(source, graph.n, 'A source');
  const seen: boolean[] = Array(graph.n).fill(false);
  const stack = [source];
  const order: number[] = [];
  while (stack.length > 0) {
    const v = stack.pop()!;
    if (seen[v]) continue;
    seen[v] = true;
    order.push(v);
    for (const w of graph.adj[v]!) stack.push(w);
  }
  return order;
}

/** Reverse postorder, or null with the cycle that prevents any order. */
export function topologicalOrder(graph: Digraph): {
  order: number[] | null;
  cycle: number[] | null;
} {
  const { postorder, cycle } = dfsExplicit(graph);
  return cycle
    ? { order: null, cycle }
    : { order: [...postorder].reverse(), cycle: null };
}

/** True if every edge goes from earlier to later in `order`. */
export function respectsEdges(
  graph: Digraph,
  order: readonly number[],
): boolean {
  if (order.length !== graph.n || new Set(order).size !== graph.n) return false;
  const at = Array<number>(graph.n);
  order.forEach((v, i) => (at[v] = i));
  return graph.adj.every((list, a) => list.every((b) => at[a]! < at[b]!));
}

/** A path 0 → 1 → … → n − 1. */
export function chain(n: number): Digraph {
  return digraph(
    n,
    Array.from({ length: Math.max(0, n - 1) }, (_, i) => [i, i + 1] as const),
  );
}

/** The lab contract. */
export function topoRun(
  n: number,
  edges: readonly Edge[],
): { order: number[] | null; cycle: number[] | null } {
  return topologicalOrder(digraph(n, edges));
}

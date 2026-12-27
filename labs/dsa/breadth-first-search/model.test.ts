import { describe, expect, it } from 'vitest';
import {
  LESSON_EDGES,
  LESSON_N,
  adjacencyLists,
  adjacencyMatrix,
  bfs,
  bfsMarkOnDequeue,
  bfsRun,
  completeGraph,
  pathTo,
  type Edge,
} from './model';
import { breadthFirstSearchExample } from './example';

const lesson = adjacencyLists(LESSON_N, LESSON_EDGES);
const run = bfs(lesson, 0);

/** A seeded generator, so random graphs repeat run to run. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function randomGraph(next: () => number): { n: number; edges: Edge[] } {
  const n = 1 + Math.floor(next() * 25);
  const m = Math.floor(next() * 2 * n);
  const edges: Edge[] = Array.from({ length: m }, () => [
    Math.floor(next() * n),
    Math.floor(next() * n),
  ]);
  return { n, edges };
}

/** Distances by repeated relaxation, with no queue: an independent check. */
function relaxedDistances(
  n: number,
  edges: readonly Edge[],
  source: number,
): (number | null)[] {
  const d: (number | null)[] = Array(n).fill(null);
  d[source] = 0;
  for (let round = 0; round < n; round++)
    for (const [a, b] of edges)
      for (const [u, v] of [
        [a, b],
        [b, a],
      ] as const)
        if (d[u] !== null && (d[v] === null || d[u]! + 1 < d[v]!))
          d[v] = d[u]! + 1;
  return d;
}

describe('the lesson graph', () => {
  it('keeps both directions of every edge, in input order', () => {
    expect(lesson.adj).toEqual([
      [1, 2],
      [0, 3],
      [0, 3, 6],
      [1, 2, 4],
      [3, 5],
      [6, 4],
      [2, 5],
      [],
    ]);
    const entries = lesson.adj.reduce((sum, list) => sum + list.length, 0);
    expect(entries).toBe(2 * LESSON_EDGES.length);
    const matrix = adjacencyMatrix(lesson);
    expect(matrix.flat()).toHaveLength(LESSON_N * LESSON_N);
    expect(matrix.flat().filter((x) => x === 1)).toHaveLength(entries);
    for (let a = 0; a < LESSON_N; a++)
      for (let b = 0; b < LESSON_N; b++)
        expect(matrix[a]![b]).toBe(matrix[b]![a]);
  });

  it('visits by distance and records the queue the figure traces', () => {
    expect(run.order).toEqual([0, 1, 2, 3, 6, 4, 5]);
    expect(run.distance).toEqual([0, 1, 1, 2, 3, 3, 2, null]);
    expect(run.parent).toEqual([null, 0, 0, 1, 3, 6, 2, null]);
    expect(run.steps).toEqual([
      { visited: 0, discovered: [1, 2], queue: [1, 2] },
      { visited: 1, discovered: [3], queue: [2, 3] },
      { visited: 2, discovered: [6], queue: [3, 6] },
      { visited: 3, discovered: [4], queue: [6, 4] },
      { visited: 6, discovered: [5], queue: [4, 5] },
      { visited: 4, discovered: [], queue: [5] },
      { visited: 5, discovered: [], queue: [] },
    ]);
    expect(run.scanned).toBe(16);
    expect(run.enqueues).toBe(7);
    expect(run.maxQueue).toBe(2);
  });

  it('rebuilds shortest paths from the parent links', () => {
    expect(pathTo(run, 5)).toEqual([0, 2, 6, 5]);
    expect(pathTo(run, 4)).toEqual([0, 1, 3, 4]);
    expect(pathTo(run, 0)).toEqual([0]);
    expect(pathTo(run, 7)).toBeNull();
    expect(() => pathTo(run, 8)).toThrow(RangeError);
  });

  it('enqueues 3 and 5 twice when vertices are marked on dequeue', () => {
    const late = bfsMarkOnDequeue(lesson, 0);
    expect(late.order).toEqual([0, 1, 2, 3, 6, 4, 5]);
    expect(late.queued).toEqual([0, 1, 2, 3, 3, 6, 4, 5, 5]);
    expect(late.enqueues).toBe(9);
  });

  it("gives card 01's answer, and a different parent when edges are reordered", () => {
    const edges: Edge[] = [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 2],
      [2, 4],
    ];
    expect(bfsRun(5, edges, 0)).toEqual({
      order: [0, 1, 3, 2, 4],
      distance: [0, 1, 2, 1, 3],
      parent: [null, 0, 1, 0, 2],
    });
    const swapped: Edge[] = [
      edges[2]!,
      edges[0]!,
      edges[1]!,
      edges[3]!,
      edges[4]!,
    ];
    expect(bfsRun(5, swapped, 0)).toEqual({
      order: [0, 3, 1, 2, 4],
      distance: [0, 1, 2, 1, 3],
      parent: [null, 0, 3, 0, 2],
    });
  });

  it('starts from several sources at distance 0', () => {
    expect(bfs(lesson, [0, 5]).distance).toEqual([0, 1, 1, 2, 1, 0, 1, null]);
    expect(bfs(lesson, [3, 3]).enqueues).toBe(7);
  });

  it('prints the example the lesson shows', () => {
    expect(breadthFirstSearchExample()).toBe(
      [
        '8 vertices, 8 edges: 0:[1,2] 1:[0,3] 2:[0,3,6] 3:[1,2,4] 4:[3,5] 5:[6,4] 6:[2,5] 7:[]',
        'bfs from 0 visits 0 1 2 3 6 4 5',
        'distance 0 1 1 2 3 3 2 –',
        'parent   – 0 0 1 3 6 2 –',
        'shortest path to 5: 0 → 2 → 6 → 5; to 7: unreachable',
        '16 list entries scanned, 7 enqueues; marking on dequeue instead: 9 enqueues',
      ].join('\n'),
    );
  });
});

describe('breadth-first search on random graphs', () => {
  it('finds the same distances as repeated relaxation', () => {
    const next = random(9);
    for (let trial = 0; trial < 300; trial++) {
      const { n, edges } = randomGraph(next);
      const source = Math.floor(next() * n);
      expect(bfsRun(n, edges, source).distance).toEqual(
        relaxedDistances(n, edges, source),
      );
    }
  });

  it('visits in non-decreasing distance, along real edges', () => {
    const next = random(10);
    for (let trial = 0; trial < 300; trial++) {
      const { n, edges } = randomGraph(next);
      const graph = adjacencyLists(n, edges);
      const r = bfs(graph, Math.floor(next() * n));
      // The queue never holds more than two distances, d and d + 1.
      for (const step of r.steps) {
        const q = step.queue.map((v) => r.distance[v]!);
        for (let i = 1; i < q.length; i++)
          expect(q[i]!).toBeGreaterThanOrEqual(q[i - 1]!);
        if (q.length > 0) expect(q.at(-1)! - q[0]!).toBeLessThanOrEqual(1);
      }
      const ds = r.order.map((v) => r.distance[v]!);
      for (let i = 1; i < ds.length; i++)
        expect(ds[i]!).toBeGreaterThanOrEqual(ds[i - 1]!);
      for (const v of r.order) {
        const p = r.parent[v];
        if (p === null || p === undefined) continue;
        expect(graph.adj[p]).toContain(v);
        expect(r.distance[v]).toBe(r.distance[p]! + 1);
        expect(pathTo(r, v)).toHaveLength(r.distance[v]! + 1);
      }
      // Each vertex enters the queue once, and each list is scanned once.
      expect(r.enqueues).toBe(r.order.length);
      const reachedEntries = r.order.reduce(
        (sum, v) => sum + graph.adj[v]!.length,
        0,
      );
      expect(r.scanned).toBe(reachedEntries);
    }
  });

  it('enqueues 1 + n(n − 1)/2 times on a complete graph if marked late', () => {
    for (const n of [2, 8, 64, 512]) {
      const k = completeGraph(n);
      expect(bfs(k, 0).enqueues).toBe(n);
      expect(bfs(k, 0).maxQueue).toBe(n - 1);
      expect(bfsMarkOnDequeue(k, 0).enqueues).toBe(1 + (n * (n - 1)) / 2);
      // The peak queue the late-marking caption shows.
      expect(bfsMarkOnDequeue(k, 0).maxQueue).toBe((n * (n - 1)) / 2 - n + 2);
      expect(bfsMarkOnDequeue(k, 0).order).toEqual(bfs(k, 0).order);
    }
  });
});

describe('refusals', () => {
  it('refuses vertices outside 0 … n − 1, and a bad n', () => {
    expect(() => adjacencyLists(3, [[0, 3]])).toThrow(RangeError);
    expect(() => adjacencyLists(3, [[-1, 0]])).toThrow(RangeError);
    expect(() => adjacencyLists(3, [[0, 1.5]])).toThrow(RangeError);
    expect(() => adjacencyLists(-1, [])).toThrow(RangeError);
    expect(() => adjacencyLists(2.5, [])).toThrow(RangeError);
    expect(() => bfs(lesson, 8)).toThrow(RangeError);
    expect(() => bfs(lesson, [])).toThrow(RangeError);
    expect(() => bfsRun(0, [], 0)).toThrow(RangeError);
  });

  it('keeps self-loops and parallel edges harmless', () => {
    const g = adjacencyLists(2, [
      [0, 0],
      [0, 1],
      [1, 0],
    ]);
    expect(g.adj).toEqual([
      [0, 1, 1],
      [0, 0],
    ]);
    expect(bfs(g, 0).distance).toEqual([0, 1]);
  });

  it('does not mutate the edges it reads', () => {
    const edges = Object.freeze(
      LESSON_EDGES.map((e) => Object.freeze([...e]) as Edge),
    );
    bfsRun(LESSON_N, edges, 0);
    expect(edges).toEqual(LESSON_EDGES);
  });
});

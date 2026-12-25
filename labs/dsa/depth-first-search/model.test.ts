import { describe, expect, it } from 'vitest';
import {
  CYCLE_EDGE,
  LESSON_EDGES,
  LESSON_N,
  chain,
  dfs,
  dfsExplicit,
  dfsPushAll,
  digraph,
  respectsEdges,
  topoRun,
  topologicalOrder,
  type Edge,
} from './model';
import { depthFirstSearchExample } from './example';

const lesson = digraph(LESSON_N, LESSON_EDGES);
const run = dfs(lesson);
const cyclic = digraph(LESSON_N, [...LESSON_EDGES, CYCLE_EDGE]);

/** A seeded generator, so random graphs repeat run to run. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function randomEdges(next: () => number, n: number, m: number): Edge[] {
  return Array.from(
    { length: m },
    () => [Math.floor(next() * n), Math.floor(next() * n)] as const,
  );
}

/** Edges only from a smaller to a larger label, after relabelling: acyclic. */
function randomDag(next: () => number, n: number, m: number): Edge[] {
  const label = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [label[i], label[j]] = [label[j]!, label[i]!];
  }
  const edges: Edge[] = [];
  for (let k = 0; k < m && n > 1; k++) {
    const a = Math.floor(next() * (n - 1));
    const b = a + 1 + Math.floor(next() * (n - 1 - a));
    edges.push([label[a]!, label[b]!]);
  }
  return edges;
}

/** Is there a directed cycle? Repeatedly remove vertices with no incoming edge. */
function hasCycleByPeeling(n: number, edges: readonly Edge[]): boolean {
  const indegree = Array<number>(n).fill(0);
  for (const [, b] of edges) indegree[b]!++;
  const ready = indegree.flatMap((d, v) => (d === 0 ? [v] : []));
  let removed = 0;
  while (ready.length > 0) {
    const v = ready.pop()!;
    removed++;
    for (const [a, b] of edges)
      if (a === v && --indegree[b]! === 0) ready.push(b);
  }
  return removed < n;
}

describe('the lesson graph', () => {
  it('keeps each edge once, in its source list', () => {
    expect(lesson.adj).toEqual([[1, 2], [3], [3, 4], [5], [5], [], [4]]);
  });

  it('enters, skips and finishes in the order the trace shows', () => {
    expect(run.preorder).toEqual([0, 1, 3, 5, 2, 4, 6]);
    expect(run.postorder).toEqual([5, 3, 1, 4, 2, 0, 6]);
    expect(run.parent).toEqual([null, 0, 0, 1, 2, 3, null]);
    expect(run.colour.every((c) => c === 'black')).toBe(true);
    expect(run.cycle).toBeNull();
    expect(run.maxDepth).toBe(4);
    expect(run.scanned).toBe(LESSON_EDGES.length);
    expect(
      run.events.map((e) =>
        e.kind === 'skip'
          ? `skip ${e.from}→${e.vertex}`
          : `${e.kind} ${e.vertex}`,
      ),
    ).toEqual([
      'enter 0',
      'enter 1',
      'enter 3',
      'enter 5',
      'finish 5',
      'finish 3',
      'finish 1',
      'enter 2',
      'skip 2→3',
      'enter 4',
      'skip 4→5',
      'finish 4',
      'finish 2',
      'finish 0',
      'enter 6',
      'skip 6→4',
      'finish 6',
    ]);
  });

  it('gives a topological order by reversing the postorder, but not by preorder', () => {
    const { order, cycle } = topologicalOrder(lesson);
    expect(order).toEqual([6, 0, 2, 4, 1, 3, 5]);
    expect(cycle).toBeNull();
    expect(respectsEdges(lesson, order!)).toBe(true);
    expect(respectsEdges(lesson, run.preorder)).toBe(false);
    // The edges that point backward in each order, as the figure draws them.
    const backward = (order: readonly number[]) =>
      LESSON_EDGES.filter(([a, b]) => order.indexOf(a) > order.indexOf(b));
    expect(backward(run.preorder)).toEqual([
      [2, 3],
      [4, 5],
      [6, 4],
    ]);
    expect(backward(order!)).toEqual([]);
  });

  it('finds the cycle 3 → 5 → 2 → 3 when 5 → 2 is added', () => {
    const r = dfs(cyclic);
    expect(r.cycle).toEqual([3, 5, 2]);
    expect(r.preorder).toEqual([0, 1, 3, 5, 2]);
    expect(r.events.at(-1)).toEqual({
      kind: 'cycle',
      vertex: 3,
      from: 2,
      depth: 5,
    });
    expect(topologicalOrder(cyclic)).toEqual({ order: null, cycle: [3, 5, 2] });
  });

  it('visits in another order with the push-all stack', () => {
    const order = dfsPushAll(lesson, 0);
    expect(order).toEqual([0, 2, 4, 5, 3, 1]);
    expect(new Set(order)).toEqual(new Set(run.preorder.slice(0, 6)));
    expect(order).not.toEqual(run.preorder.slice(0, 6));
    // Its visit order puts 5 before 3, against the edge 3 → 5.
    expect(order.indexOf(5)).toBeLessThan(order.indexOf(3));
  });

  it("gives card 01's order, and its cycle once [3, 0] is added", () => {
    const edges: Edge[] = [
      [0, 1],
      [2, 1],
      [1, 3],
    ];
    expect(dfs(digraph(4, edges)).postorder).toEqual([3, 1, 0, 2]);
    expect(topoRun(4, edges)).toEqual({ order: [2, 0, 1, 3], cycle: null });
    expect(topoRun(4, [...edges, [3, 0]])).toEqual({
      order: null,
      cycle: [0, 1, 3],
    });
  });

  it('prints the example the lesson shows', () => {
    expect(depthFirstSearchExample()).toBe(
      [
        '7 courses, 8 prerequisite edges: 0:[1,2] 1:[3] 2:[3,4] 3:[5] 4:[5] 5:[] 6:[4]',
        'enter order (preorder): 0 1 3 5 2 4 6',
        'finish order (postorder): 5 3 1 4 2 0 6',
        'topological order (reverse postorder): 6 0 2 4 1 3 5',
        'deepest path of open calls: 4',
        'add 5 → 2: scanning 2 reaches grey 3, cycle 3 → 5 → 2 → 3, no order exists',
      ].join('\n'),
    );
  });
});

describe('random graphs', () => {
  it('matches the explicit stack to the recursion exactly', () => {
    const next = random(11);
    for (let trial = 0; trial < 300; trial++) {
      const n = 1 + Math.floor(next() * 20);
      const g = digraph(n, randomEdges(next, n, Math.floor(next() * 2 * n)));
      const { events, ...recursive } = dfs(g);
      void events;
      expect(dfsExplicit(g)).toEqual(recursive);
    }
  });

  it('orders every acyclic graph and finds a real cycle otherwise', () => {
    const next = random(12);
    let cycles = 0;
    for (let trial = 0; trial < 400; trial++) {
      const n = 1 + Math.floor(next() * 20);
      const edges =
        trial % 2 === 0
          ? randomDag(next, n, Math.floor(next() * 3 * n))
          : randomEdges(next, n, Math.floor(next() * 1.5 * n));
      const g = digraph(n, edges);
      const { order, cycle } = topoRun(n, edges);
      expect(cycle !== null).toBe(hasCycleByPeeling(n, edges));
      if (cycle) {
        cycles++;
        expect(order).toBeNull();
        for (let i = 0; i < cycle.length; i++)
          expect(g.adj[cycle[i]!]).toContain(cycle[(i + 1) % cycle.length]);
        expect(new Set(cycle).size).toBe(cycle.length);
      } else {
        expect(respectsEdges(g, order!)).toBe(true);
        // Each list is scanned once in a complete search.
        expect(dfs(g).scanned).toBe(edges.length);
      }
    }
    expect(cycles).toBeGreaterThan(50);
  });

  it('visits exactly the vertices the recursion reaches, with the push-all stack', () => {
    const next = random(13);
    for (let trial = 0; trial < 200; trial++) {
      const n = 1 + Math.floor(next() * 20);
      const g = digraph(n, randomDag(next, n, Math.floor(next() * 2 * n)));
      const reached = new Set<number>();
      const walk = (v: number) => {
        reached.add(v);
        for (const w of g.adj[v]!) if (!reached.has(w)) walk(w);
      };
      walk(0);
      expect(new Set(dfsPushAll(g, 0))).toEqual(reached);
    }
  });
});

describe('depth', () => {
  it('overflows the call stack on a long chain, but not with an explicit stack', () => {
    expect(() => dfs(chain(100_000))).toThrow(RangeError);
    expect(() => dfs(chain(100_000))).toThrow(
      'Maximum call stack size exceeded',
    );
    const r = dfsExplicit(chain(100_000));
    expect(r.maxDepth).toBe(100_000);
    expect(r.postorder[0]).toBe(99_999);
    expect(topologicalOrder(chain(100_000)).order![0]).toBe(0);
  });
});

describe('refusals', () => {
  it('refuses vertices out of range and a bad n', () => {
    expect(() => digraph(3, [[0, 3]])).toThrow(RangeError);
    expect(() => digraph(3, [[-1, 0]])).toThrow(RangeError);
    expect(() => digraph(3, [[0, 1.5]])).toThrow(RangeError);
    expect(() => digraph(-1, [])).toThrow(RangeError);
    expect(() => dfsPushAll(lesson, 7)).toThrow(RangeError);
  });

  it('treats a self-loop as a cycle of one vertex and an empty graph as ordered', () => {
    expect(
      topoRun(2, [
        [0, 1],
        [1, 1],
      ]),
    ).toEqual({ order: null, cycle: [1] });
    expect(topoRun(0, [])).toEqual({ order: [], cycle: null });
  });

  it('does not mutate the edges it reads', () => {
    const edges = Object.freeze(
      LESSON_EDGES.map((e) => Object.freeze([...e]) as Edge),
    );
    topoRun(LESSON_N, edges);
    expect(edges).toEqual(LESSON_EDGES);
  });
});

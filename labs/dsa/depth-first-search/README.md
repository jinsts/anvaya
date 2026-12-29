# Independent practice

Implement `solve(n, edges)` in `starter.ts` before opening `model.ts`. It runs
depth-first search over a directed graph with vertices `0 … n − 1` and returns
a topological order or the cycle that prevents one:

- Build adjacency lists: each edge `[a, b]` goes from `a` to `b` and is
  appended to `a`'s list, in the order the edges are given.
- Give every vertex a colour: white before its visit starts, grey while it
  runs, black when it has finished.
- Start a visit from each vertex still white, in increasing order. A visit
  colours its vertex grey, scans its list in order, visits each white
  neighbour, skips black ones, then colours the vertex black and records it
  as finished.
- If no edge ever reaches a grey vertex, return `order`: the finish order
  reversed, and `cycle: null`.
- At the first edge from `v` to a grey vertex `w`, stop and return
  `order: null` and `cycle`: the open visits from `w` down to `v`, starting
  with `w`. A self-loop is a cycle of one vertex.
- The input is not mutated. A vertex or `n` that is not an integer in range is
  refused with a `RangeError`.

For example, `n = 3` and edges `[[0, 2], [1, 2]]` finish 2, 0, then 1, so the
order is `[1, 0, 2]`.

Run `pnpm lab dsa/depth-first-search` from the repository root. Every case
fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before
opening the reference, explain why a vertex finishes only after every vertex
it can reach, why that makes the reversed finish order respect every edge,
and why an edge to a black vertex is not a cycle but an edge to a grey one is.
Then make your version survive a path of 100,000 vertices without recursion.

Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`; no
accounts or downloads are needed.

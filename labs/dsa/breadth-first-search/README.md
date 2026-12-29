# Independent practice

Implement `solve(n, edges, source)` in `starter.ts` before opening `model.ts`.
It runs breadth-first search on an undirected graph with vertices
`0 … n − 1` and returns `{ order, distance, parent }`:

- Build adjacency lists: each edge `[a, b]` is appended to `a`'s list and to
  `b`'s, in the order the edges are given. A self-loop `[a, a]` is added to
  `a`'s list once.
- Start with the source in a queue at distance 0. Repeatedly dequeue a vertex,
  append it to `order`, and scan its list in order: every neighbour not yet
  seen gets the distance one more than the vertex's, the vertex as its
  `parent`, and a place at the back of the queue.
- Mark a vertex as seen when it is enqueued, not when it is dequeued, so it
  enters the queue once.
- Vertices the search never reaches keep a `null` distance and parent, and
  the source's parent is `null`.
- The input is not mutated.
- A vertex, source or `n` that is not an integer in range (`n` must be at
  least 1 for a source to exist) is refused with a `RangeError`.

For example, `n = 3`, edges `[[0, 1], [0, 2]]` and source 1 give order
`[1, 0, 2]`, distance `[1, 0, 2]` and parent `[1, null, 0]`.

Run `pnpm lab dsa/breadth-first-search` from the repository root. Every case
fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before
opening the reference, explain why the first time a vertex is seen gives its
shortest distance, why the order of the edges can change the visit order and
the parents but not the distances, and what goes wrong if you mark vertices
only when you dequeue them.

The model counts queue operations and adjacency-list entries; it does not
weigh edges. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`; no accounts or downloads are needed.

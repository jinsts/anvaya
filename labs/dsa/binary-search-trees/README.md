# Independent practice

Implement `solve(keys, queries)` in `starter.ts` before opening `model.ts`. It
inserts the keys, in order, into an empty binary search tree, then searches the
tree for each query, and returns `{ inorder, height, results }`:

- Every key in a node's left subtree is smaller than the node's key, and every
  key in its right subtree is larger.
- Insertion starts at the root and goes left for a smaller key and right for a
  larger one, and attaches the new key as a leaf where that path runs out. A
  key that is already in the tree is ignored.
- `inorder` lists the keys by an inorder walk; `height` counts the edges on
  the longest path down from the root, −1 for an empty tree.
- Each result says whether the query was `found` and how many keys the search
  `compares` it with: every node on its path, including the one that matched.
- The inputs are not mutated.
- A key or query that is not a finite number is refused with a `TypeError`.

For example, keys `[2, 1, 3]` and queries `[3, 4]` give inorder `[1, 2, 3]`,
height 1, and results `{ found: true, compares: 2 }` and
`{ found: false, compares: 2 }`: both searches go right from 2 to 3.

Run `pnpm lab dsa/binary-search-trees` from the repository root. Every case
fails until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before
opening the reference, explain why an unsuccessful search compares exactly as
many keys as the depth at which insertion would place the missing key, and why
the same keys in a different order can give a different height.

The model counts key comparisons and does not rebalance. Use Node 24.23.0 and
pnpm 12.31.0 after `pnpm install --frozen-lockfile`; no accounts or downloads
are needed.

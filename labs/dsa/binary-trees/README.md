# Independent practice

Implement `solve(list)` in `starter.ts` before opening `model.ts`. It reads a
binary tree from a level-order list and returns
`{ preorder, inorder, postorder, levelOrder, height }`:

- The list gives the root, then each node's left and right child in turn,
  level by level, with `null` for a missing child. A `null` has no children
  of its own, so it uses no later entries, and nulls at the end of the list
  may be left out. An empty list is an empty tree.
- **Preorder** records a node before its left and right subtrees, **inorder**
  between them and **postorder** after both. **Level order** records the
  nodes level by level from the root down, left to right within a level.
- `height` counts the edges on the longest path down from the root: 0 for a
  single node and −1 for an empty tree.
- The input is not mutated.
- An entry with no node left to be a child of is refused with a `RangeError`;
  an entry that is neither `null` nor a finite number with a `TypeError`.

For example, `[2, null, 3]` is 2 with a right child 3: preorder and inorder
are `[2, 3]`, postorder is `[3, 2]`, level order is `[2, 3]` and the height
is 1.

Run `pnpm lab dsa/binary-trees` from the repository root. Every case fails
until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before
opening the reference, explain how your reader knows which node a list entry
belongs to, why a `null` entry must not be given children, and how deep your
traversal's recursion goes on a tree shaped like a list.

The model counts node visits and call frames. It does not describe how a
JavaScript engine sizes its call stack. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`; no accounts or downloads are needed.

# Independent practice

Implement `solve(values, operations)` in `starter.ts` before opening
`model.ts`. Build a singly linked list from `values`, behind a sentinel node
that holds no value, apply the operations in order, and return
`{ values, hops, writes }`:

- `{ op: 'insert', at: p, value }` puts `value` at position `p` (0 to the
  current length). Reach the predecessor by following `p` links from the
  sentinel; then set two links: the new node's link to the predecessor's
  successor, and the predecessor's link to the new node.
- `{ op: 'remove', at: p }` removes the value at position `p` (0 to length −
  1). Follow `p` links to the predecessor and set one link, past the removed
  node.
- `hops` totals the links followed and `writes` the links set. `values` lists
  the values in link order after the last operation.
- The input is not mutated.
- A position outside its range, or one that is not an integer, is refused with
  a `RangeError`.

For example, inserting 2 at position 1 into `[1, 3]` follows one link (from
the sentinel to 1), sets two links and returns
`{ values: [1, 2, 3], hops: 1, writes: 2 }`.

Run `pnpm lab dsa/linked-lists` from the repository root. Every case fails
until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before
opening the reference, explain why the writes never depend on the position but
the hops do, why the sentinel lets position 0 use the same steps as any other,
and which of the two writes of an insertion must come first.

The model counts unit-cost link hops and writes. It does not describe how a
JavaScript engine lays out objects. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`; no accounts or downloads are needed.

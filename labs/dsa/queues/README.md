# Independent practice

Implement `solve(ops, capacity)` in `starter.ts` before opening `model.ts`. It
applies the operations, in order, to an empty queue kept in a ring buffer of
`capacity` cells, and returns `{ dequeued, buffer, head, copies }`:

- The front of the queue is at cell `head`, which starts at 0, and the queue
  holds `size` values in the cells `head`, `head + 1`, … taken mod the
  capacity.
- A number enqueues that value at cell `(head + size) mod capacity`. If the
  ring is full, the enqueue first doubles the capacity, copying the values
  front first into cells 0, 1, … of the new buffer and setting `head` to 0.
- `'dequeue'` removes the front value, appends it to `dequeued`, clears its
  cell to `null` and moves `head` forward one cell, wrapping from the last cell
  to 0.
- `copies` counts every value copied by growth; the ring never shrinks.
- The input is not mutated.
- A dequeue from an empty queue, or a capacity that is not a positive integer,
  is refused with a `RangeError`.

For example, `[1, 'dequeue', 2]` with capacity 2 gives `dequeued: [1]`,
`buffer: [null, 2]`, `head: 1` and no copies: the second value goes to cell 1
because the front moved there, not to cell 0.

Run `pnpm lab dsa/queues` from the repository root. Every case fails until you
implement the starter; the ordinary quality gate checks the reference against
the same hidden contracts (`practice.test.ts`). Before opening the reference,
explain why the cell an enqueue writes depends on `head` as well as `size`,
why `head` does not return to 0 when the queue empties, and why growth must
copy in queue order rather than cell order.

The model is a textbook ring buffer with unit-cost writes. It does not describe
how a JavaScript engine stores arrays. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`; no accounts or downloads are needed.

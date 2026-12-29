# Independent practice

Implement `solve(ops, capacity)` in `starter.ts` before opening `model.ts`. It
applies the operations, in order, to an empty stack kept in a buffer of
`capacity` cells, and returns `{ popped, stack, capacity, copies }`:

- A number pushes that value onto the top. If the buffer is full, the push
  first doubles the capacity, copying every value the stack holds.
- `'pop'` removes the top value and appends it to `popped`. If the stack is
  then non-empty and at most a quarter full (`4 × size ≤ capacity`), the
  capacity halves, rounding down, copying every value left.
- `copies` counts every value copied by a resize; `stack` lists the values
  left from bottom to top, and `capacity` is the final buffer size.
- The input is not mutated.
- A pop from an empty stack, or a capacity that is not a positive integer, is
  refused with a `RangeError`.

For example, `[1, 2, 'pop']` with capacity 2 gives `popped: [2]`,
`stack: [1]`, `capacity: 2` and no copies: one value in two cells is half full,
not a quarter.

Run `pnpm lab dsa/stacks` from the repository root. Every case fails until you
implement the starter; the ordinary quality gate checks the reference against
the same hidden contracts (`practice.test.ts`). Before opening the reference,
explain why a pop that empties the stack never shrinks it, why a stack that
started with a large buffer can shrink after its first pop, and why the copies
a resize makes equal the size of the stack, not the capacity.

The model is a textbook resizing array with unit-cost writes. It does not
describe how a JavaScript engine stores arrays. Use Node 24.23.0 and pnpm
12.31.0 after `pnpm install --frozen-lockfile`; no accounts or downloads are
needed.

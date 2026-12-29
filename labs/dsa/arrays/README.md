# Independent practice

Implement `solve(values, capacity, index, value)` in `starter.ts` before opening
`operations.ts`. It inserts `value` at `index` into a dynamic array whose
buffer has `capacity` cells and holds `values` in order, and returns
`{ values, capacity, copies, shifts }`:

- If the buffer is full (`values.length === capacity`), it first doubles,
  copying every value into the new buffer; `copies` counts them.
- Every value from `index` onward then moves one place right; `shifts` counts
  them.
- The input array is not mutated.
- An index outside `0..length`, or a capacity that is not a positive integer at
  least the length, is refused with a `RangeError`.

For example, inserting 30 at index 2 into `[12, 24, 36, 48]` with capacity 4
grows to capacity 8 (4 copies), shifts 36 and 48 (2 shifts), and returns
`[12, 24, 30, 36, 48]`.

Run `pnpm lab dsa/arrays` from the repository root. Every case fails until you
implement the starter; the ordinary quality gate checks the reference against
the same hidden contracts (`practice.test.ts`). Before opening the reference,
explain why the shifts depend on the index but the copies do not, and why
appending to a full buffer copies values without shifting any.

The model is a textbook dense array of unit-cost cells with doubling growth. It
does not describe how a JavaScript engine stores an `Array`. Use Node 24.23.0
and pnpm 12.31.0 after `pnpm install --frozen-lockfile`; no accounts or
downloads are needed.

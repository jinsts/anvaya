# Independent practice

Implement `solve(values, target)` in `starter.ts` before opening `model.ts`.
`values` is sorted in non-decreasing order. Scan it from both ends for two
different indices `i < j` with `values[i] + values[j] === target`, and return
`{ pair, sums }`:

- Start with `i` at the first index and `j` at the last.
- Compute `values[i] + values[j]`. If it equals the target, stop and return
  `[i, j]`. If it is smaller, move `i` one place right; if larger, move `j` one
  place left.
- Stop with `pair: null` when `i` meets `j`: an index never pairs with itself.
- `sums` counts the sums computed.
- The input array is not mutated.
- Values that are not integers in non-decreasing order, or a target that is
  not an integer, are refused with a `RangeError`.

For example, `[1, 2, 4, 7]` with target 6 computes 1 + 7 = 8 (too large, move
`j`), 1 + 4 = 5 (too small, move `i`) and 2 + 4 = 6, so it returns
`{ pair: [1, 2], sums: 3 }`.

Run `pnpm lab dsa/two-pointers` from the repository root. Every case fails
until you implement the starter; the ordinary quality gate checks the
reference against the same hidden contracts (`practice.test.ts`). Before
opening the reference, explain why a sum below the target means `values[i]`
cannot be part of any remaining pair, why the scan computes at most n − 1
sums, and why it can return a different pair from the one a brute-force
search finds first.

The model assumes integers whose sums are exact and unit-cost addition and
comparison. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`; no accounts or downloads are needed.

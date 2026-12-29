# Independent practice

Implement `solve(keys, bucketCount, maxLoad)` in `starter.ts` before opening
`model.ts`. It inserts the keys, in order, into a hash table with chaining and
returns `{ buckets, resizes }`:

- Keys are non-negative integers that are their own hash codes, so key `k`
  belongs in bucket `k mod m`, where `m` is the current bucket count.
- A key equal to one already in the table is skipped.
- Before adding a new key, if `size + 1` would exceed `maxLoad × m`, the table
  doubles `m` and reinserts every key: old buckets in index order, each chain
  from its start. A new key goes at the end of its chain.
- The input is not mutated.
- A bucket count that is not a positive integer, a maximum load that is not a
  positive number, or a key that is not a non-negative integer is refused with
  a `RangeError`.

For example, `[2, 6, 7]` into 4 buckets with a maximum load of 1 gives
`[[], [], [2, 6], [7]]` and no resize: 2 and 6 collide in bucket 2.

Run `pnpm lab dsa/hash-maps` from the repository root. Every case fails until
you implement the starter; the ordinary quality gate checks the reference
against the same hidden contracts (`practice.test.ts`). Before opening the
reference, explain why a resize can separate two keys that collided, why it
can never separate two keys whose difference is a multiple of the new bucket
count, and why skipping a duplicate needs an equality check, not just the
bucket.

The model is a textbook chained hash table with unit-cost hashing and
comparison. It does not describe how a JavaScript engine implements `Map`. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`; no
accounts or downloads are needed.

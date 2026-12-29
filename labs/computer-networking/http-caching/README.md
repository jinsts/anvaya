# Independent practice

Implement `solve(shared, response, changes, requests)` in `starter.ts` before
opening `model.ts`. It is one HTTP cache with a single address.

`shared` is true for a CDN or a proxy, and false for a browser. `response` is
`{ cacheControl, etag, vary }`: the rules that the origin sends with every
answer. Each may be missing. `changes` are the moments when the origin gets new content, and
a request is `{ at, fields }`. Times are in seconds. The content is version 1 at
first, and one more after every change; a change at the very moment of a
request counts already. Return `{ result, version }` for each request.

**Is there an answer to use?**

- `cacheControl` is text such as `max-age=60, s-maxage=600`. Upper and lower case do not matter, spaces
  around the parts do not either, and a value may stand in quotes.
- With `no-store`, nothing is stored. With `private`, a shared cache stores
  nothing.
- With `vary`, there is one stored answer for each combination of values of these request
  fields. A missing field is a value of its own, different from an empty one. The names may be written in any case. If one
  of the names is `*`, no stored answer can be used.

**Is it fresh?**

- An answer is fresh for `s-maxage` seconds in a shared cache, if that is given, and otherwise
  for `max-age`. After exactly that time it is stale. With `no-cache`, or without either number, it is stale at once.
- If it is fresh, the result is `'hit'`, with the version that is stored.

**If it is stale**

- The cache asks the origin. If `etag` is true and the content is still the same, the result is
  `'304'`. The answer counts as fresh again from this moment.
- Otherwise the result is `'200'`, and the new answer replaces the old one.

If nothing is stored, the result is `'200'` as well. Throw a `RangeError` if the time that would be used is not a whole number,
or if a request is earlier than the one before.

For example, with `max-age=10`, an ETag and no changes, requests at 0, 5 and 12 give `200`, `hit` and
`304`, all with version 1.

Run `pnpm lab computer-networking/http-caching` from the repository root. Every
case fails until you implement the starter; the ordinary quality gate checks
the reference against the same hidden contracts (`practice.test.ts`). Before opening the
reference, write down in which cases a client can get an old version.

`caching.txt` is recorded by `caching.sh` in a network namespace: `curl` 8.18 asks
`cache.mjs`, a small cache in Node.js, in front of `origin.mjs`. It is made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

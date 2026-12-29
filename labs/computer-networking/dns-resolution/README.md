# Independent practice

Implement `solve(zones, queries)` in `starter.ts` before opening `model.ts`. It
is a resolver that answers its clients' questions for the address of a name.
All queries share one cache, which is empty at the start.

A **zone** is `{ name, negative, records }`, and stands for the server that has
it. A **record** is `{ name, type, ttl, value }`:

- `A`: an address of this name. A name may have several, with the same TTL.
- `CNAME`: this name is another name for `value`.
- `NS`: this name is a zone of its own, and another server has it. (`value` is
  the name of that server. You need only the name of the zone.)

Names in zones are written in lower case and without the last dot; the root is
`.`. Queries may be in any case. Times and TTLs are in seconds.

**A server**, asked for a name, answers from its own zone:

1. If the name is, or lies below, the name of an `NS` record, it returns that
   record: a referral.
2. If there is a `CNAME`, it returns that, and goes on with the other name. It
   returns what it has collected if that name belongs to another server or has
   been visited already.
3. Otherwise it returns the addresses.
4. If there are none, it returns `NODATA` if the name is the zone's own or has
   something at or below it, and `NXDOMAIN` if not. Both may be kept for
   `negative` seconds.

**The resolver** looks in its cache first, for the address and then for a
`CNAME`, which it follows. If it finds nothing, it asks the server of the
closest zone above the name (or at it) that its cache knows, and the root's
otherwise. It keeps everything from the reply for as long as the TTL says; a
newer record replaces an older one. Then it looks in its cache again.

- An entry that was learned at `t` with a TTL of `n` is no longer valid at
  `t + n`. The query that learned it may use it anyway, even if the TTL is 0.
- `NXDOMAIN` and `NODATA` belong to the name at the end of the aliases.

For each query, return `{ result, ttl, asked }`: the list of addresses in the
zone's order, `'NXDOMAIN'` or `'NODATA'`; the smallest remaining time of the
entries that led to it; and the names of the zones whose servers were asked, in
order. If the aliases form a circle, or a referral leads to a zone that is not in
`zones`, the result is `'SERVFAIL'` with a TTL of 0.

Throw a `RangeError` if there is no root zone, or if the queries are not in the
order of `at`.

For example, if the root has `uk NS` and `uk` has `tea.uk A` with a TTL of 10,
then queries at 0 and 4 seconds return a TTL of 10 with `asked: ['.', 'uk']`, and
a TTL of 6 with `asked: []`.

Run `pnpm lab computer-networking/dns-resolution` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why the resolver needs two kinds of
entries, and which of them usually lives longer.

`dns.txt` is recorded by `dns.sh` in a network namespace. `authority.ts` is the
server of one zone, `resolver.ts` runs the reference model on real sockets, and
`dig` 9.20 asks both. The recording is made by
`labs/computer-networking/native/registry.ts`; see its README for the tools. Use
Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

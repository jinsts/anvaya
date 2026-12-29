# Independent practice

Implement `solve(routes, destination)` in `starter.ts` before opening
`model.ts`. A route is `{ prefix, via?, metric? }`: a CIDR block, whose address
may have host bits set, the next router's address, and a preference that is 0
if absent.

- Of the routes whose prefix holds the destination, choose the one with the
  longest prefix, and of those the one with the lowest metric. The order of
  the list does not matter.
- Return that route object unchanged.
- An IPv4 route never holds an IPv6 destination, and the reverse.
- If no route holds the destination, throw an `Error` whose message contains
  `No route`.
- Refuse with a `RangeError`: a malformed prefix or destination, and a choice
  between two routes with the same prefix and the same metric.

You may import `parseAddress`, `parseCidr` and `contains` from
`../ip-addressing/model`, the previous lesson's model.

For example, with `[{ prefix: '0.0.0.0/0', via: '10.0.0.254' }, { prefix:
'10.0.0.0/24' }]`, a packet to `10.0.0.9` takes the second route and one to
`9.9.9.9` the first.

Run `pnpm lab computer-networking/longest-prefix-routing` from the repository
root. Every case fails until you implement the starter; the ordinary quality
gate checks the reference against the same hidden contracts
(`practice.test.ts`). Before opening the reference, explain why sorting the
table once by prefix length and taking the first match gives the same answer.

The recorded table, choices and probes (`routes.txt`) come from `routes.sh`,
run in network namespaces by `labs/computer-networking/native/registry.ts`;
see its README for the tools. Use Node 24.23.0 and pnpm 12.31.0 after
`pnpm install --frozen-lockfile`.

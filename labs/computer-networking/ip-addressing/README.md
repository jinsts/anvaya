# Independent practice

Implement `solve(cidr, address)` in `starter.ts` before opening `model.ts`.
`cidr` is an address with a prefix length, such as `'10.20.40.7/18'`; its
address need not be the block's first. Return:

- `network`: the block in CIDR notation, starting at its first address;
- `broadcast`: its last address for IPv4 prefix lengths of 0 to 30, otherwise
  `null`;
- `hosts`: how many addresses hosts may use, as a `bigint`: all but the
  network and broadcast addresses for IPv4 prefix lengths of 0 to 30, and
  every address for /31, /32 and IPv6;
- `contains`: whether `address` is in the block.

IPv4 is dotted decimal without leading zeros. IPv6 input is eight groups of 1
to 4 hexadecimal digits, with `::` at most once for one or more groups of
zeros. IPv6 output follows RFC 5952: lowercase, no leading zeros, and `::` for
the longest run of two or more zero groups, the first if two tie. Refuse with
a `RangeError`: anything else, a prefix length that is missing, has a leading
zero or is longer than the address, and a block and address of different
versions.

For example, `solve('10.0.0.1/24', '10.0.0.2')` returns network
`10.0.0.0/24`, broadcast `10.0.0.255`, `254n` hosts and `true`.

Run `pnpm lab computer-networking/ip-addressing` from the repository root.
Every case fails until you implement the starter; the ordinary quality gate
checks the reference against the same hidden contracts (`practice.test.ts`).
Before opening the reference, explain why JavaScript's 32-bit `&` alone gives
a negative network number for `200.1.2.3`, and what fixes it.

Use Node 24.23.0 and pnpm 12.31.0 after `pnpm install --frozen-lockfile`.

# Independent practice

Implement `solve(space, access)` in `starter.ts` before opening `paging.ts`.
`space` is one process's page tables: `root` names the top table, and
`tables` maps each table's name to its present entries by index (0–511). An
entry either points to the next table (`next`) or maps a physical frame
(`frame`, the frame's address divided by 4096), and carries `writable` and
`user` rights. `access` is `{ address, write, user }`.

Walk the tables the way x86-64 hardware does with four levels and 4 KiB
pages: bits 47–39 of the address index the top table (level 4), bits 38–30
level 3, bits 29–21 level 2, bits 20–12 level 1, and bits 11–0 are the offset.
Return:

- `{ physical }`: the frame's address plus the offset. A `frame` entry at
  level 3 or 2 maps a 1 GiB or 2 MiB page, so the offset keeps 30 or 21 bits.
- `{ fault: 'not-present', level }` for the first level whose entry is
  missing.
- `{ fault: 'protection', reason }` when the page is reached but the access is
  not allowed. Rights combine along the walk: `'user'` if a user access meets
  any entry without user rights (checked first), otherwise `'write'` if a
  write meets any entry that is not writable, whoever writes.

Throw a `RangeError` for an address that is not an integer from 0 to
2^47 − 1, and a `TypeError` for a missing table, a frame at level 4, a pointer
at level 1, or a huge frame not aligned to its page size.

Run `pnpm lab operating-systems-runtime-internals/page-tables`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
missing entry at level 3 saves 512 × 512 entries of tables below it.

## Recorded evidence

`tables.c` maps a fresh region at 16 TiB, far from every other mapping, asks
the kernel not to back it with transparent huge pages, writes one byte in each
of 512 pages spaced 4 KiB, 2 MiB or 1 GiB apart, and reads `VmPTE` from
`/proc/self/status` before and after, in an order that rotates each round. It
reads counters and times nothing. The shared native runner
(`../native/registry.ts`) records `tables.json` with its date, compiler,
kernel, CPU and command; `paging.test.ts` checks that every round added exactly
the tables `tablesFor` counts.

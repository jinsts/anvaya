# Independent practice

Implement `solve(mappings)` in `starter.ts` before opening `rss.ts`.
`mappings` gives, for each process, the identifiers of the physical pages it
has resident. Pages are 4 KiB, and the same identifier in two processes is one
page that both map. Return, for each process, in KiB:

- `rss`: every resident page in full;
- `pss`: each page divided by the number of processes that map it, the exact
  total rounded down to a whole KiB;
- `uss`: only the pages no other process maps.

Throw a `RangeError` for an empty identifier or one a process lists twice,
and a `TypeError` for a process whose pages are not a list.

Run `pnpm lab operating-systems-runtime-internals/resident-memory`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why the sum of every process's RSS can exceed the machine's RAM while the sum
of their PSS cannot.

## Recorded evidence

`rss.c` builds two mappings in four processes: a 256-page file that all four
read, and 256 anonymous pages that P1 wrote before forking P2, P3 and P4, of
which P4 then wrote the first 128. While all four are alive, P1 reads both
mappings' `Rss`, `Pss` and shared and private counts from each process's
`/proc/<pid>/smaps`. `cache.c` writes a 64 MiB file, drops it from the page
cache, reads it with `read()` and drops it again, reading `MemFree`,
`MemAvailable` and `Cached` from `/proc/meminfo` at each moment, five rounds.
Both read counters and time nothing. The shared native runner
(`../native/registry.ts`) records `rss.json` and `cache.json` with their date,
compiler, kernel, CPU and command; `rss.test.ts` checks the smaps values
against the model and the relationships the lesson states about the cache.

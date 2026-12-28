# Independent practice

Implement `solve(events)` in `starter.ts` before opening `faults.ts`. The
events act on processes that share one anonymous private mapping, with pages
numbered from 0, and on the pages of one file. Process `P1` exists at the
start with no page present. Events are:

- `{ op: 'read', process, page }` and `{ op: 'write', process, page }` on the
  anonymous mapping;
- `{ op: 'read-file', process, page }` on the file;
- `{ op: 'fork', parent, child }` and `{ op: 'exit', process }`.

Follow Linux's rules for private memory:

- Reading an absent page maps the shared zero page read-only: a minor fault.
- Writing an absent page, or a page mapped read-only, is a minor fault. It
  allocates a new frame for an absent or zero page; copies the frame when
  another running process still maps it; and otherwise reuses the frame and
  makes it writable.
- `fork` gives the child every anonymous page of the parent, sharing each
  frame and write-protecting it in both. It does not copy file pages.
- Reading a file page that no process has read before is a major fault (it
  needs I/O) and puts the page in the page cache; reading a cached page is a
  minor fault. A page the process already reads costs nothing.
- Fault-around: a file fault first maps every cached page of the faulting
  page's window of 16 (pages 0–15, 16–31 and so on) that the process does not
  map yet. Those pages then cost the process nothing to read.

Return `{ faults, shared }`: each process's `{ minor, major }`, including
processes that exited, in the order they were created, and the number of
anonymous frames, not counting the zero page, that two or more running
processes map at the end. Throw a `RangeError` for an event of a process that
is not running, a fork to a name already used, or a page that is not a
non-negative integer, and a `TypeError` for an unknown op.

Run `pnpm lab operating-systems-runtime-internals/page-faults`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
parent that writes a page after its only child exited still takes a fault,
and why a child reading 16 cached file pages takes only one.

## Recorded evidence

`faults.c` runs the same steps on 64 pages, three rounds, and counts its own
faults with `getrusage`: reading new pages, writing them, writing new pages
and writing them again, then after `fork` the child reading and writing them
and the parent writing after the child exits, and last reading a 64-page file
whose cached pages it dropped with `posix_fadvise(POSIX_FADV_DONTNEED)`, with
readahead turned off by `MADV_RANDOM`, and then a child reading the same,
now cached, file pages. The file is mapped on a 64 KiB boundary so that
fault-around's windows start at page 0, as the model assumes. `overcommit.c` asks for one region of
twice the RAM and four of three quarters each, without touching them. The
shared native runner (`../native/registry.ts`) records `faults.json` and
`overcommit.json` with their date, compiler, kernel, CPU and command;
`faults.test.ts` checks every recorded count against the model.

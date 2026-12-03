# Independent practice

Implement `solve(ops, limit)` in `starter.ts` before opening `heap.ts`. The
operations are `{ op: 'alloc', id, size }` and `{ op: 'free', id }`, run in
order through a toy size-class allocator that may hold at most `limit` pages
of 4 KiB:

- A request of 1 to 2048 bytes rounds up to a size class, a power of two from
  16 to 2048. Each class carves slots, in address order, from pages that hold
  only that class. Small pages start at address 0x10000.
- A freed slot goes on its class's free list; a request takes the newest
  freed slot first, then the next uncarved slot of a page of its class, then a
  new page.
- A page whose slots are all free goes back to the system, and its slots leave
  the free list. A new page takes the lowest returned address first, otherwise
  the next address after every page used so far.
- A request over 2048 bytes gets whole pages of its own, at addresses from
  0x7f0000000000 upwards that are never reused, returned as soon as it is
  freed.
- A request that would need more than `limit` pages gets `null`, like
  `malloc`, and changes nothing.

Return `{ addresses, live, held }`: the address each alloc got (or `null`),
the bytes the program asked for and has not freed, and the bytes of pages the
allocator holds. Throw a `RangeError` for a size that is not a positive whole
number, an id already used, or a free of an id that is not allocated.

Run `pnpm lab operating-systems-runtime-internals/allocators`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why freeing
63 of every 64 blocks can leave `held` exactly where it was.

## Recorded evidence

`heap.c` measures glibc's real `malloc`, not this model: in each of five
fresh processes it allocates and writes 200,000 blocks of 64 bytes, frees all
but every 64th, calls `malloc_trim(0)`, frees the rest, trims again, then
writes and frees one 8 MiB block, reading its resident size from
`/proc/self/statm` after each step. It reads counters and times nothing; the
C library's version is part of the result. The shared native runner
(`../native/registry.ts`) records `heap.json` with its date, compiler, kernel,
CPU and command; `heap.test.ts` checks the relationships the lesson states.

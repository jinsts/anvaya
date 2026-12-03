# Independent practice

Implement `solve(events, permits)` in `starter.ts` before opening
`semaphore.ts`. Events are `{ thread, op: 'wait' }` and
`{ thread, op: 'post' }`, in the order they happen, against a counting
semaphore that starts with `permits`:

- `wait` takes a permit if the value is above 0; otherwise the thread blocks.
- `post` hands its permit to the thread that has been blocked longest or, if
  none is blocked, adds 1 to the value. Any thread may post: a semaphore has
  no owner.

Return `{ proceeded, waiting, value }`: the threads that got a permit, in the
order they got it; the threads still blocked, longest first; and the value
left. Throw a `RangeError` for permits that are not a whole number from 0, an
event by a blocked thread or an empty thread name, and a `TypeError` for an
unknown op.

Run `pnpm lab operating-systems-runtime-internals/semaphores`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain how a
semaphore that starts at 0 makes one thread wait for another.

## Recorded evidence

`permits.c` has six threads enter a section guarded by a semaphore of two
permits 2,000 times each and records the most threads ever inside at once.
Then three readers keep a pthread read-write lock busy with overlapping reads
while one writer asks for it 20 ms after they start, once with glibc's
default kind, which prefers readers, and once with
`PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP`, alternating each round; it
counts the reads that finished while the writer waited. The shared native
runner (`../native/registry.ts`) records `permits.json` (five rounds) with
its date, compiler, kernel, CPU and command; `semaphore.test.ts` checks the
relationships the lesson states.

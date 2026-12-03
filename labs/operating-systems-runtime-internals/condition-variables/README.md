# Independent practice

Implement `solve(events, capacity)` in `starter.ts` before opening
`queue.ts`. Events are `{ thread, op: 'put', item }` and
`{ thread, op: 'take' }`, in the order they happen, against a bounded
blocking queue that holds at most `capacity` items:

- A put on a full queue blocks its producer, which keeps its item; a take on
  an empty queue blocks its consumer.
- A put that finds a consumer blocked hands the item straight to the consumer
  that has waited longest.
- A take that frees a slot lets the longest-waiting producer's item in at once.

Return `{ completions, queue, blocked }`: what completed, in order, as
`"P put a"` or `"C took a"`; the items left, oldest first; and the threads
still blocked, in the order they blocked. Throw a `RangeError` for a capacity
that is not a positive whole number, an event by a blocked thread or an empty
thread name, and a `TypeError` for an unknown op.

Run `pnpm lab operating-systems-runtime-internals/condition-variables`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why a real consumer must check that the queue is non-empty again after it
wakes, although this model's hand-off makes that unnecessary.

## Recorded evidence

`buffer.c` moves 200,000 numbers from one producer to three consumers through
a pthread queue of four slots guarded by one mutex and two condition
variables, with every wait in a while loop. Each consumer counts the times it
returned from `pthread_cond_wait` to a queue that was still empty, and the
program checks that every number was taken exactly once. The shared native
runner (`../native/registry.ts`) records `buffer.json` (five rounds) with its
date, compiler, kernel, CPU and command; `queue.test.ts` checks the
relationships the lesson states.

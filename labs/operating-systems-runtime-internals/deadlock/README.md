# Independent practice

Implement `solve(snapshot)` in `starter.ts` before opening `waitfor.ts`.
`snapshot` is `{ holds, waits }`: the locks each thread holds, and the lock
each thread is waiting for (or `null`). Build the wait-for graph: a thread
waiting for a lock that another thread holds waits for that holder; a wait
for a lock nobody holds is no edge. Each thread waits for at most one lock.

Return a deadlock cycle as the list of threads in it, starting from the
alphabetically first and following the waits, or `null` if there is none.
Threads that wait on the cycle without being in it are not part of it. With
several cycles, return the one whose threads, joined by commas in that order,
sort first. Throw a `RangeError` for a lock held by two threads, a thread
waiting for a lock it holds, or a wait for an empty lock name.

Run `pnpm lab operating-systems-runtime-internals/deadlock`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why, when
each thread waits for at most one lock, following the waits from any thread
either stops or comes round in a loop.

## Recorded evidence

`Transfer.java` starts two JVM threads that take two account locks in
opposite orders, with a latch that makes each take its first lock before
either asks for the second, so they always deadlock. The program then runs
`jcmd <its own pid> Thread.print` and prints the deadlock section of the
report, with addresses replaced by `0xADDR`. The shared native runner
(`../native/registry.ts`) builds and runs it with OpenJDK 21 and compares the
output with `transfer-output.txt`; `waitfor.test.ts` checks that the report's
two threads wait for each other as the model's cycle says.

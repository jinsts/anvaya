# Independent practice

Implement `solve(tasks, carriers)` in `starter.ts` before opening
`carriers.ts`. Each task is a virtual thread's steps: `{ cpu }` work,
`{ sleep }` (a blocking call that unmounts the thread) or `{ pinnedSleep }`
(the same call inside `synchronized`, which in JDK 21 keeps the thread
mounted). `carriers` is the number of carrier threads.

Return each task's finish time and the carrier time spent pinned. CPU work and
pinned sleeps hold a carrier; a sleep gives it up until the thread wakes. A
mounted thread keeps its carrier from one CPU or pinned step to the next; a
thread that needs a carrier waits for a free one, first come, first served
(by when it became ready, then task order). Throw a `RangeError` for carriers
that are not a whole number of at least 1, or a step that is negative or of
an unknown kind.

Run `pnpm lab operating-systems-runtime-internals/jvm-threads`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
million sleeping virtual threads need no more carriers than ten.

## Recorded evidence

`Threads.java` times 1,000 tasks that each sleep 100 ms on 100 platform
threads and on virtual threads; times eight virtual threads that sleep 100 ms
while holding a lock, inside `synchronized` and with a `ReentrantLock`, on two
carriers (`-Djdk.virtualThreadScheduler.parallelism=2`); and runs
`jcmd <pid> Thread.dump_to_file -format=json` on itself while 100 virtual
threads sleep. The shared native runner runs it through its `java` kind; its
parser reads the dump file and records each thread container's name, thread
count and first thread's top frame in `threads.json`, with the timings, date,
JDK, kernel, CPU and command.

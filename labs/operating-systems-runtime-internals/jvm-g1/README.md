# Independent practice

Implement `solve(lines)` in `starter.ts` before opening `g1log.ts`. `lines`
are G1's `-Xlog:gc` output. A pause line looks like
`[0.166s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 78M->65M(216M) 2.463ms`.

Return the pauses in order, each with its GC number, kind, heap use before and
after in MB, and pause in ms; the count of each kind; and the nearest-rank
median and p99, the maximum and the total pause time. The kinds are `young`
(Pause Young (Normal)), `concurrent-start`, `prepare-mixed`, `mixed`,
`remark`, `cleanup` and `full`. Ignore lines that are not pauses. Throw a
`RangeError` for a pause of an unknown kind.

Run `pnpm lab operating-systems-runtime-internals/jvm-g1`. The attempt throws
until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
Remark pause shows almost no change in heap use.

## Recorded evidence

`Work.java` is the `work` service's request handling without the network:
eight threads handle requests for six seconds; each builds a response of
short-lived objects, keeps one in four in a cache of the 5,000 most recent
(so cached responses live a while and then die old), and sleeps 1 ms as its
blocking call. The shared native runner runs it with `-Xmx64m -Xlog:gc`
through its `java` measurement kind and records `work-g1.json`: request
count, latency percentiles and every GC log line, with the date, JDK, kernel,
CPU and command. The ZGC lesson runs the same program.

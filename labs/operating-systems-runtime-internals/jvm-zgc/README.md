# Independent practice

Implement `solve(lines)` in `starter.ts` before opening `zgclog.ts`. `lines`
are generational ZGC's `-Xlog:gc,gc+phases` output, such as
`[0.988s][info][gc,phases] GC(3) y: Pause Mark Start 0.019ms`.

Return its pauses in order (GC number; generation `young` for `y:` or `Y:`,
`old` for `O:`; kind `mark-start`, `mark-end` or `relocate-start`; ms), the
number of minor and major collections (counted on the line that ends each,
the one with `->`), the nearest-rank p99, the maximum and the total pause,
and the total time of concurrent phases. Ignore other lines. Throw a
`RangeError` for a gc line with a pause of an unknown kind.

Run `pnpm lab operating-systems-runtime-internals/jvm-zgc`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
collector with shorter pauses can still slow a service down.

## Recorded evidence

The shared native runner runs the G1 lesson's `Work.java` again, for six
seconds in a 64 MB heap, with `-XX:+UseZGC -XX:+ZGenerational
-Xlog:gc,gc+phases`, through its `java` measurement kind, and records
`work-zgc.json`: request count, latency percentiles and every GC log line,
with the date, JDK, kernel, CPU and command. The tests compare it with the G1
lesson's `work-g1.json`.

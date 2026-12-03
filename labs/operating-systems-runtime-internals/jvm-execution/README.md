# Independent practice

Implement `solve(calls, policy)` in `starter.ts` before opening `tiers.ts`.
`policy` gives the call counts after which a method is compiled at tier 3
(`tier3At`) and tier 4 (`tier4At`), the cost of one call at tiers 0, 3 and 4,
optional calls after which the compiled code is thrown away (`deoptAfter`),
and `interpretOnly` for `-Xint`.

Return which tier runs each call, grouped into runs of consecutive calls at
one tier, and the total cost. Once a method has run `tier3At` calls the next
run at tier 3, and once it has run `tier4At`, at tier 4; a deoptimization
after a listed call sends it back to tier 0 and restarts its count. Throw a
`RangeError` for calls that are negative or not whole, thresholds that are
not whole numbers with `1 <= tier3At < tier4At`, or a negative cost.

Run `pnpm lab operating-systems-runtime-internals/jvm-execution`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
benchmark that times only its first thousand calls misleads.

## Recorded evidence

`Hot.java` calls a small method, `score`, in 40 batches of 1,000 calls and
times each batch. The shared native runner records its bytecode with
`javap -c` as `hot-javap.txt`, a drift-checked artifact, and runs it twice
through its `java` measurement kind: with `-XX:+PrintCompilation`, whose
compile events for `Hot::score` the parser keeps, and with `-Xint`. Both runs
are recorded as `hot-jit.json` and `hot-interpreted.json` with the date, JDK,
kernel, CPU and command; the runner removes `JAVA_TOOL_OPTIONS`,
`_JAVA_OPTIONS` and `JDK_JAVA_OPTIONS` before running Java.

# Independent practice

Implement `solve(heap, roots, writes, barrier)` in `starter.ts` before opening
`mark.ts`. `heap` maps each object to its pointer slots (an object name or
`null`); `roots` names the objects the program reaches directly; each write
stores a pointer (or `null`) into an object's slot once `after` objects have
been scanned; `barrier` turns a Dijkstra-style write barrier on.

Mark with three colours. Roots start grey on a first-in, first-out worklist;
each step scans one grey object, shading its white children grey in slot
order, and blackens it. With the barrier on, writing a pointer to a white
object into a black one shades the white object grey. Writes planned after
marking ends are applied before the sweep. Return the survivors (black at the
end) and the lost objects (reachable from the roots at the end but white),
each sorted. Throw a `RangeError` for a pointer, root or write naming no
object, a write to a slot the object lacks, or an `after` that is negative or
not a whole number.

Run `pnpm lab operating-systems-runtime-internals/gc-designs`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
write into a grey object needs no barrier.

## Recorded evidence

`gc.mjs` allocates two million short-lived objects and keeps one in twenty
for the rest of the run. The shared native runner runs it with
`node --trace-gc` through its `node` measurement kind and records `gc.json`:
each collection's kind (Scavenge for the young generation, Mark-Compact for
the whole heap), heap size before and after, pause, and, where V8 reports it,
marking done incrementally beforehand, with the date, Node version, kernel,
CPU and command.

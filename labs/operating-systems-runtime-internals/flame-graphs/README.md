# Independent practice

Implement `solve(folded)` in `starter.ts` before opening `fold.ts`. `folded`
lists sampled stacks, each as frames from the root to the leaf joined by
`;`, with how many samples had that stack.

Return the flame graph: one rectangle per distinct path of frames, with its
name, depth (0 at the root), start and width in samples, and self (samples in
which it was the leaf). Children sit above their parent starting at its
start; siblings are sorted alphabetically; rectangles are ordered by depth,
then start. Return the total sample count too. Throw a `RangeError` for a
count that is not a positive whole number or a stack with an empty frame.

Run `pnpm lab operating-systems-runtime-internals/flame-graphs`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why the
x-axis is sorted alphabetically rather than by time.

## Recorded evidence

`work.mjs` handles requests in a loop for 1.5 s (parse a query, render a page
of HTML, checksum it), then waits 0.5 s on a timer. The shared native runner
(`../native/registry.ts`) runs it twice with `node --cpu-prof
--cpu-prof-interval 500`, once as usual and once with V8's compiling tiers
turned off (`--no-opt --no-sparkplug --no-maglev`), folds each `.cpuprofile`
into stacks of `work.mjs`'s own functions plus V8's entries such as `(idle)`
and `(garbage collector)`, and records `profile-default.json` and
`profile-interpreted.json` with the date, Node version, kernel, CPU and
command. This is the runner's `node` measurement kind, which needs no
toolchain variable.

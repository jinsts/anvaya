# Independent practice

Implement `solve(program, module)` in `starter.ts` before opening
`queues.ts`. A program is a list of statements: `{ log }` prints a line;
`{ tick }`, `{ promise }` and `{ immediate }` queue a callback, whose own
statements follow the same rules, with `process.nextTick`,
`Promise.resolve().then` or `setImmediate`. `module` is `commonjs` (the
default) or `esm`.

Return the lines in the order Node prints them. After the main body and
after every immediate, Node empties the nextTick queue, then the promise
queue, and repeats until both are empty; immediates run one at a time in the
order queued. In an ES module the promise queue is emptied once before the
nextTick queue right after the main body. Throw a `RangeError` for an unknown
module type or statement.

Run `pnpm lab operating-systems-runtime-internals/microtasks`. The attempt
throws until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why a
nextTick queued inside a promise callback runs after the other promise
callbacks already queued.

## Checked against real Node

The hidden cases live in `cases.ts`. `node.test.ts` turns each into a
JavaScript file with `toJavaScript`, runs it as `.cjs` or `.mjs` under the
Node that runs the gate, and checks that it prints the expected order, so the
expected answers are Node's, not only the model's. The card's program and the
lesson's example are checked the same way. No recording is kept, because the
orders are fixed by Node's rules and are checked on every run.

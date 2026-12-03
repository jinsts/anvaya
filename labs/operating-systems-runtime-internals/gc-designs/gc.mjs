// gc.mjs: a program that allocates many short-lived objects and keeps one in
// twenty for the rest of the run, so that most die young and a few grow old.
// Run under `node --trace-gc`, V8 prints one line per collection: Scavenge
// for the young generation, Mark-Compact for the whole heap.
//
//   node --trace-gc gc.mjs [allocations]
//
// It prints how many objects it kept.
const keep = [];
let sink = 0;
const total = Number(process.argv[2] ?? 2000000);
for (let i = 0; i < total; i++) {
  const temporary = { i, text: 'x'.repeat(16) };
  sink += temporary.text.length;
  if (i % 20 === 0) keep.push(new Array(32).fill(i));
}
console.log(`kept ${keep.length} of ${total} (${sink} characters seen)`);

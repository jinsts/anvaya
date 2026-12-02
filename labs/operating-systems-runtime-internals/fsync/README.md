# Independent practice

Implement `solve(files, ops, crashAfter)` in `starter.ts` before opening
`durability.ts`. The disk starts with `files` (name to contents), all durable.
Apply the first `crashAfter` operations, then crash, and return the files the
program can count on finding, by name in name order. Operations are:

- `{ op: 'create', name }`: a new empty file, in memory;
- `{ op: 'write', name, data }`: replace the file's contents, in memory;
- `{ op: 'fsync', name }`: make that file's contents durable, but not the
  directory entry that names it;
- `{ op: 'rename', from, to }`: move the name atomically, in memory;
- `{ op: 'fsyncDir' }`: make the directory's entries durable.

A crash keeps only what was made durable. A file named in the durable
directory whose contents never were made durable comes back empty. Throw a
`RangeError` for a crash point outside 0 to `ops.length`, an operation on a
missing file, or a create of an existing name, and a `TypeError` for an
unknown op.

Run `pnpm lab operating-systems-runtime-internals/fsync`. The attempt throws
until you implement it; the ordinary quality gate checks the reference
against the same contracts. Before opening the reference, explain why the
model reports what the program can count on, while a real crash may keep more.

## Recorded evidence

`save.c` replaces `config.txt` the durable way: write a temporary file, fsync
it, rename it over the old name, fsync the directory. The shared native runner
(`../native/registry.ts`) traces it with strace from its first `openat` and
compares the trace with `save-trace.txt`. With `--cost`, it times 200 writes of
4 KiB with and without fsync after each, alternating, 15 rounds; the runner
records `cost.json` with its date, compiler, kernel, CPU and command.
`durability.test.ts` checks the trace's order of calls and the relationships
the lesson states about the cost.

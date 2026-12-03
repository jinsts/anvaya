# Independent practice

Implement `solve(ops, limit)` in `starter.ts` before opening `fds.ts`.
Process `P1` starts with descriptors 0, 1 and 2 taken. The operations are:

- `{ op: 'open', process, path, cloexec? }`: create a new open-file
  description at offset 0 and point the lowest free descriptor at it;
- `{ op: 'dup', process, fd }`: point the lowest free descriptor at the same
  description as `fd`, without close-on-exec;
- `{ op: 'close', process, fd }`;
- `{ op: 'read', process, fd, bytes }`: advance the description's offset;
- `{ op: 'fork', parent, child }`: give the child a copy of the parent's
  table, pointing at the same descriptions;
- `{ op: 'exec', process }`: close the process's close-on-exec descriptors.

open and dup take the lowest free descriptor below `limit`, or return
`'EMFILE'`. Return `{ tables, returned }`: each process's descriptors from 3
up, in order, as `{ fd, description, path, offset, cloexec }` (descriptions
are numbered from 1 in the order they were created), and what each open and
dup returned. Throw a `RangeError` for an unknown process or descriptor, a
fork to an existing name, a negative or fractional read, or a limit below 3,
and a `TypeError` for an unknown op.

Run `pnpm lab operating-systems-runtime-internals/file-descriptors`. The
attempt throws until you implement it; the ordinary quality gate checks the
reference against the same contracts. Before opening the reference, explain
why a child that reads through an inherited descriptor moves its parent's
offset.

## Recorded evidence

`fds.c` opens a file, dups the descriptor, opens the file again with
`O_CLOEXEC`, reads through the first descriptor, has a forked child read
through its copy of the second, closes and reopens, lists its descriptors
before and after an `exec` of itself, and opens until a limit of 16
descriptors fails with `EMFILE`. It prints descriptor numbers and offsets, so
its output is the same on every run: the shared native runner
(`../native/registry.ts`) rebuilds it and compares with `fds-output.txt`, and
`fds.test.ts` checks every printed number against the model's run of the same
steps.

import { readFileSync } from 'node:fs';
import { describe as group, expect, it } from 'vitest';
import { RECORDED, fdsExample, run } from './fds';

const recorded = readFileSync(
  'labs/operating-systems-runtime-internals/file-descriptors/fds-output.txt',
  'utf8',
)
  .trimEnd()
  .split('\n');

it('prints the lesson example', () => {
  expect(fdsExample()).toBe(
    'returned: 3, 4, 5, 3\nP1: 3→#3 data.txt@0, 4→#1 data.txt@8, 5→#2 data.txt@0 cloexec\nP3 after exec: 3→#3 data.txt@0, 4→#1 data.txt@8\nlimit 16: 10 more opens, then EMFILE (highest descriptor 15)',
  );
});

group('the model against fds.c', () => {
  // Every number fds.c printed follows from the model's run of the same
  // steps: the descriptors returned, the shared and separate offsets, the
  // offset after the child's read, the descriptors left after exec, and the
  // opens left under a limit of 16.
  const r = run(RECORDED);
  const steps = (n: number) => run(RECORDED.slice(0, n));
  it('returned the same descriptors', () => {
    expect(recorded[0]).toBe(
      `open gives ${r.returned[0]}, dup gives ${r.returned[1]}, open again gives ${r.returned[2]}`,
    );
    expect(recorded[3]).toBe(
      `after closing 3, the next open gives ${r.returned[3]}`,
    );
  });
  it('shared the offset through dup and fork, not a second open', () => {
    const afterRead = steps(4).tables.P1!;
    expect(recorded[1]).toBe(
      `read 5 bytes through 3: offset ${afterRead[0]!.offset} through 3, ${afterRead[1]!.offset} through 4, ${afterRead[2]!.offset} through 5`,
    );
    expect(recorded[2]).toBe(
      `a child read 3 bytes through its copy of 4: offset ${steps(6).tables.P1![0]!.offset} through 3 in the parent`,
    );
  });
  it('closed only the close-on-exec descriptor at exec', () => {
    const fds = (p: string) =>
      r.tables[p]!.map((s) => `${s.fd}=${s.path}`).join(' ');
    expect(recorded[4]).toBe(`before exec, descriptors from 3: ${fds('P1')}`);
    expect(recorded[5]).toBe(`after exec, descriptors from 3: ${fds('P3')}`);
  });
  it('ran out of descriptors where the model does', () => {
    expect(fdsExample().split('\n').at(-1)).toBe(
      'limit 16: 10 more opens, then EMFILE (highest descriptor 15)',
    );
    expect(recorded[6]).toBe(
      'with a limit of 16 descriptors: 10 more opens, then EMFILE (highest descriptor 15)',
    );
  });
});

group('the model', () => {
  it('keeps a description alive while any descriptor refers to it', () => {
    const t = run([
      { op: 'open', process: 'P1', path: 'f' },
      { op: 'dup', process: 'P1', fd: 3 },
      { op: 'close', process: 'P1', fd: 3 },
      { op: 'read', process: 'P1', fd: 4, bytes: 1 },
    ]).tables.P1!;
    expect(t).toEqual([
      { fd: 4, description: 1, path: 'f', offset: 1, cloexec: false },
    ]);
  });
  it('answers card 01’s prediction', () => {
    const t = run([
      { op: 'open', process: 'P1', path: 'access.log' },
      { op: 'fork', parent: 'P1', child: 'W' },
      { op: 'open', process: 'W', path: 'access.log' },
      { op: 'read', process: 'P1', fd: 3, bytes: 4 },
      { op: 'read', process: 'W', fd: 4, bytes: 9 },
    ]);
    expect(t.tables.W!.map((s) => s.offset)).toEqual([4, 9]);
    expect(t.tables.P1!.map((s) => s.offset)).toEqual([4]);
  });
});

// Independent cross-check: every hidden case's expected order is what real
// Node prints for the same program, as CommonJS or as an ES module.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { CASES } from './cases';
import { EXAMPLE, toJavaScript } from './queues';

const folder = mkdtempSync(join(tmpdir(), 'anvaya-microtasks-'));
const runInNode = (
  program: Parameters<typeof toJavaScript>[0],
  esm: boolean,
  name: string,
) => {
  const file = join(folder, `${name}.${esm ? 'mjs' : 'cjs'}`);
  writeFileSync(file, toJavaScript(program));
  return execFileSync(process.execPath, [file], { encoding: 'utf8' })
    .trim()
    .split('\n');
};

CASES.forEach((c, i) =>
  it(`real Node agrees with unseen case ${i + 1}`, () =>
    expect(runInNode(c.program, c.module === 'esm', `case-${i + 1}`)).toEqual(
      c.expected,
    )),
);

it('real Node prints the lesson’s example in both module types as the lesson says', () => {
  expect(runInNode(EXAMPLE, false, 'example')).toEqual([
    'sync 1',
    'sync 2',
    'tick',
    'promise',
    'immediate',
  ]);
  expect(runInNode(EXAMPLE, true, 'example')).toEqual([
    'sync 1',
    'sync 2',
    'promise',
    'tick',
    'immediate',
  ]);
});

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { order, orderExample, toJavaScript, type Stmt } from './queues';

it('prints the lesson’s expected output', () =>
  expect(orderExample()).toBe(
    'CommonJS: sync 1, sync 2, tick, promise, immediate\nES module: sync 1, sync 2, promise, tick, immediate',
  ));

const CARD: Stmt[] = [
  {
    immediate: [
      { log: 'A' },
      { tick: [{ log: 'B' }] },
      { promise: [{ log: 'C' }] },
    ],
  },
  { promise: [{ log: 'F' }, { tick: [{ log: 'G' }] }] },
  { tick: [{ log: 'E' }] },
  { log: 'H' },
];

it('card 01: a CommonJS script, as the model and real Node both order it', () => {
  const expected = ['H', 'E', 'F', 'G', 'A', 'B', 'C'];
  expect(order(CARD)).toEqual(expected);
  const file = join(mkdtempSync(join(tmpdir(), 'anvaya-card-')), 'card.cjs');
  writeFileSync(file, toJavaScript(CARD));
  expect(
    execFileSync(process.execPath, [file], { encoding: 'utf8' })
      .trim()
      .split('\n'),
  ).toEqual(expected);
});

it('renders a program as JavaScript with the matching calls', () =>
  expect(toJavaScript([{ tick: [{ log: 'x' }] }])).toBe(
    "process.nextTick(() => {\n  console.log('x');\n});\n",
  ));

it('example.cjs, shown on the page, is the example rendered by toJavaScript', async () => {
  const { readFileSync } = await import('node:fs');
  const { EXAMPLE } = await import('./queues');
  expect(
    readFileSync(
      'labs/operating-systems-runtime-internals/microtasks/example.cjs',
      'utf8',
    ),
  ).toBe(toJavaScript(EXAMPLE));
});

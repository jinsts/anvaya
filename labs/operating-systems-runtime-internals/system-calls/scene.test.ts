import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { pathScene } from './scene';
import { callPath, parseNumbers } from './trace';

const text = readFileSync(join(import.meta.dirname, 'numbers.txt'), 'utf8');
const scene = pathScene(text);

it('enters the kernel exactly when the model’s path does', () => {
  expect(sceneProblems(scene)).toEqual([]);
  ['getpid', 'clock_gettime'].forEach((name, chapter) => {
    const modes = scene.frames
      .filter((f) => f.chapter === chapter)
      .map((f) => f.stats!.mode);
    expect(modes.includes('kernel')).toBe(
      callPath(name, parseNumbers(text)).entersKernel,
    );
    expect(modes.at(-1)).toBe('user');
  });
});

it('runs the handler that the recorded number selects', () => {
  const frame = scene.frames.find((f) =>
    f.blocks.some((b) => b.id === 'handler pid' && b.state === 'active'),
  )!;
  const cpu = frame.blocks.find((b) => b.id === 'cpu')!;
  const kernel = frame.decks.find((d) => d.id === 'kernel')!;
  expect(kernel.names![cpu.col]).toBe(String(parseNumbers(text).getpid));
});

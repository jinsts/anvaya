import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { VALUES, sumScene } from './scene';

const listing = readFileSync(join(import.meta.dirname, 'sum-O2.txt'), 'utf8');
const scene = sumScene(listing);
const total = (i: number) =>
  Number(scene.frames.at(i)!.blocks.find((b) => b.id === 'total')!.label);

it('runs the committed loop to the array’s sum', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(total(0)).toBe(0);
  expect(total(-1)).toBe(VALUES.reduce((a, b) => a + b, 0));
});

it('adds each value once and jumps back once fewer', () => {
  const ran = (text: string) => {
    const line = scene.listings![0]!.lines.find(([, t]) => t.includes(text))!;
    return scene.frames.filter((f) => f.at![0] === line[0]);
  };
  expect(ran('addl (%rdi)')).toHaveLength(VALUES.length);
  const jumps = ran('jne');
  expect(jumps).toHaveLength(VALUES.length);
  expect(jumps.filter((f) => f.text.includes('jumps back'))).toHaveLength(
    VALUES.length - 1,
  );
});

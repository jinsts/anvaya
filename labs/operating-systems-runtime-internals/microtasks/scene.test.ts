import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { ORDERS, queuesScene } from './scene';

const scene = queuesScene(
  readFileSync(join(import.meta.dirname, 'example.cjs'), 'utf8'),
);

it('prints in the model’s order, beside the program’s own lines', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const f of scene.frames) {
    const printed = f.blocks
      .filter((b) => b.deck === 'printed')
      .sort((a, b) => a.col - b.col)
      .map((b) => b.id);
    expect(printed).toEqual(ORDERS[f.chapter]!.slice(0, printed.length));
  }
  const last = scene.frames.at(-1)!;
  expect(last.blocks.every((b) => b.deck === 'printed')).toBe(true);
  expect(ORDERS[0]).not.toEqual(ORDERS[1]);
});

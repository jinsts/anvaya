import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { sumFloat32 } from './example';
import { ORDERS, scene } from './scene';

it('shows the model’s totals for both summation orders', () => {
  expect(sceneProblems(scene)).toEqual([]);
  ORDERS.forEach(({ values }, i) => {
    const last = scene.frames.filter((f) => f.chapter === i).at(-1)!;
    expect(last.stats).toEqual({
      added: 5,
      'exact total': 16777220,
      'binary32 total': sumFloat32(values).total,
    });
  });
});

it('asks about a tie the model really rounds down', () => {
  const ask = scene.frames.find((f) => f.ask)!.ask!;
  expect(ask.answer).toBe(String(Math.fround(2 ** 24 + 1)));
});

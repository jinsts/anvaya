import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { traceCache } from './example';
import { READS, scene } from './scene';

it('counts the simulator’s hits and misses', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const results = traceCache(READS, 16, 2).map((a) => a.result);
  expect(scene.frames.at(-1)!.stats).toEqual({
    hits: results.filter((r) => r === 'hit').length,
    misses: results.filter((r) => r === 'miss').length,
  });
});

it('leaves slot 1 empty while blocks 0 and 2 fight over slot 0', () => {
  for (const frame of scene.frames)
    expect(
      frame.blocks.filter((b) => b.deck === 'cache' && b.col === 1),
    ).toEqual([]);
  expect(
    scene.frames.at(-1)!.blocks.find((b) => b.deck === 'cache')!.label,
  ).toBe('B0');
});

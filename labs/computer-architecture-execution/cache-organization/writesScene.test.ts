import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { simulateCache, summarize } from './example';
import { ACCESSES, STORES, writesScene } from './writesScene';

it('sends as many writes down as the simulator does', () => {
  expect(sceneProblems(writesScene)).toEqual([]);
  (['write-through', 'write-back'] as const).forEach((write, chapter) => {
    const { nextLevelWrites } = summarize(
      simulateCache(ACCESSES, { lineBytes: 16, sets: 2, ways: 2, write }),
    );
    const last = writesScene.frames
      .filter((f) => f.chapter === chapter)
      .at(-1)!;
    expect(last.stats).toEqual({
      stores: STORES,
      'next-level writes': nextLevelWrites,
    });
  });
});

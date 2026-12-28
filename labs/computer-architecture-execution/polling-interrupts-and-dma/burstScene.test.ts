import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { burstScene, runs } from './burstScene';

it('ends each chapter with the model’s entries and longest delay', () => {
  expect(sceneProblems(burstScene)).toEqual([]);
  runs.forEach((run, chapter) => {
    const last = burstScene.frames.filter((f) => f.chapter === chapter).at(-1)!;
    expect(last.stats!['handler entries']).toBe(run.handlerEntries);
    expect(last.stats!['longest wait']).toBe(Math.max(...run.delays));
    expect(last.blocks.every((b) => b.deck === 'handled')).toBe(true);
  });
});

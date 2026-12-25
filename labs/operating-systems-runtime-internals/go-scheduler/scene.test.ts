import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { run, scene } from './scene';

it('accounts for all eight goroutines in every step', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const { stats, blocks } of scene.frames) {
    const { running, waiting, finished } = stats as Record<string, number>;
    expect(running! + waiting! + finished!).toBe(8);
    expect(blocks).toHaveLength(running! + waiting!);
  }
});

it('says what the model did', () => {
  expect(run.finish).toBe(10);
  const by = Object.fromEntries(run.runs.map((r) => [r.g, r]));
  expect(by.g8).toMatchObject({ p: 0, stolenFrom: null });
  expect(run.events.map((e) => e.text).filter((t) => t.includes('steals')))
    .toMatchInlineSnapshot(`
      [
        "P1 steals g2, g3, g4, g5 from P0",
        "P2 steals g6, g7 from P0",
        "P3 steals g3, g4 from P1",
      ]
    `);
  // Four on the Ps and one waiting for each at the end of the stealing.
  const busy = scene.frames.filter((f) => f.chapter === 1).at(-1)!;
  expect(busy.stats).toMatchObject({ running: 4, waiting: 4 });
});

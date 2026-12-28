import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE, view } from './view';
import { scene } from './scene';

it('labels every process with the PIDs the model gives it', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const last = scene.frames.at(-1)!;
  for (const [viewer, deck] of [
    ['shell', 'host'],
    ['worker', 'box'],
  ] as const)
    for (const { name, pid } of view(EXAMPLE, viewer).processes)
      expect(
        last.blocks.find((b) => b.id === `${name} in ${deck}`)!.label,
      ).toBe(String(pid));
  expect(last.links).toHaveLength(2);
  expect(last.stats!.hostname).toBe(view(EXAMPLE, 'worker').hostname);
});

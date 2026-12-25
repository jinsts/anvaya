import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE, simulate } from './faults';
import { scene, steps } from './scene';

it('shows every event of the example with the model’s fault counts', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(EXAMPLE.length + 1);
  const total = Object.values(simulate(EXAMPLE).faults).reduce((a, b) => ({
    minor: a.minor + b.minor,
    major: a.major + b.major,
  }));
  expect(scene.frames.at(-1)!.stats).toMatchObject({
    'minor faults': total.minor,
    'major faults': total.major,
  });
});

it('links every page to the frame the model maps', () => {
  scene.frames.slice(1).forEach((f, k) => {
    for (const [name, pages] of Object.entries(steps[k]!.mappings))
      for (const m of pages)
        expect(f.links).toContainEqual({
          id: `${name} maps ${m.page}`,
          from: `${name} page ${m.page}`,
          to: `frame ${m.frame}`,
        });
  });
});

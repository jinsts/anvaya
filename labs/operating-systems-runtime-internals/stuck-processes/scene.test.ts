import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE } from './diagnose';
import { FOUND, scene } from './scene';

it('sorts every thread where the model’s diagnosis puts it', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const last = scene.frames.at(-1)!;
  EXAMPLE.forEach((t, i) =>
    expect(last.blocks.find((b) => b.id === t.name)!.deck).toBe(FOUND[i]),
  );
  expect(new Set(FOUND).size).toBe(4);
});

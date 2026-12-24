import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { SECRET, spectreScene } from './spectreScene';

it('keeps the cached line through the rollback, at the secret’s position', () => {
  expect(sceneProblems(spectreScene)).toEqual([]);
  const lines = spectreScene.frames.map(
    (f) => f.blocks.find((b) => b.deck === 'probe')?.col,
  );
  const never = undefined;
  expect(lines).toEqual([never, never, never, SECRET, SECRET, SECRET]);
});

import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE } from './mutex';
import { scene, steps } from './scene';

it('shows the word, the holder and the sleepers after every call', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(EXAMPLE.length + 1);
  scene.frames.slice(1).forEach((f, k) => {
    const { word, holder, waiting } = steps[k]!.after;
    const on = (deck: string) =>
      f.blocks
        .filter((b) => b.deck === deck)
        .sort((a, b) => a.col - b.col)
        .map((b) => b.label);
    expect(on('word')).toEqual([String(word)]);
    expect(on('holder')).toEqual(holder ? [holder] : []);
    expect(on('asleep')).toEqual(waiting);
  });
});

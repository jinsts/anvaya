import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene, survives } from './scene';

it('shows after each step what the model says a crash leaves', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const f of scene.frames) {
    const left = survives(f.chapter, f.stats!.step as number);
    expect(f.stats!['a crash now leaves']).toBe(left);
    // The disk platform and the crash platform must tell the same story.
    const at = (deck: string) =>
      f.blocks.find((b) => b.deck === deck && b.col === 0)!.label;
    expect(at('disk')).toBe(at('crash'));
  }
  const ends = [0, 1].map((c) =>
    scene.frames.findLast((f) => f.chapter === c)!,
  );
  expect(ends.map((f) => f.stats!['a crash now leaves'])).toEqual([
    'new',
    'empty',
  ]);
});

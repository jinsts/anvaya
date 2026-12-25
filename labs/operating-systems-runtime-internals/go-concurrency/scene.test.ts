import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { scene, verdicts } from './scene';

/** Whether the arrows drawn lead from the write to the read. */
function ordered(frame: Frame) {
  const id = (label: string) => frame.blocks.find((b) => b.label === label)!.id;
  const seen = new Set([id('a=')]);
  for (const from of seen)
    for (const l of frame.links!) if (l.from === from) seen.add(l.to);
  return seen.has(id('a?'));
}

it('draws a path to the read exactly when the model finds no race', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(verdicts).toEqual([[], [], [[1, 4]]]);
  const judged = scene.frames.filter((f) => f.stats!.verdict !== '–');
  expect(judged.map((f) => f.stats!.verdict)).toEqual([
    'no race',
    'no race',
    'race',
  ]);
  expect(judged.map(ordered)).toEqual([true, true, false]);
});

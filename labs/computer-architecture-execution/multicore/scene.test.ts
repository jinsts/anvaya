import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { lostUpdate } from './models';
import { scene } from './scene';

const counter = (chapter: number) =>
  Number(
    scene.frames
      .filter((f) => f.chapter === chapter)
      .at(-1)!
      .blocks.find((b) => b.deck === 'memory')!.label,
  );

it('replays to the model’s final values', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const [lost, kept] = lostUpdate(false);
  expect([counter(0), counter(1)]).toEqual([lost!.final, kept!.final]);
  expect(lostUpdate(true).map((o) => o.final)).toEqual([kept!.final]);
});

import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { AT_ONCE, DRAINED, TOO_EARLY, lost, stop } from './deploy';
import { scene } from './scene';

describe('the scene with three deploys', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('ends every chapter with the losses of its plan', () =>
    expect(
      [0, 1, 2].map(
        (c) => scene.frames.filter((f) => f.chapter === c).at(-1)!.stats!.Lost,
      ),
    ).toEqual([AT_ONCE, TOO_EARLY, DRAINED].map((p) => lost(stop(p)))));

  it('closes A only after the last request was sent there', () => {
    const decks = scene.frames
      .filter((f) => f.chapter === 2)
      .map((f) => f.decks[0]!.label);
    expect(decks).toEqual([
      'Backend A: working, but leaving',
      'Backend A: working, but leaving',
      'Backend A: closed for new ones',
      'Backend A: ended',
    ]);
  });
});

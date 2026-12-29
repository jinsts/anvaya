import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene } from './scene';

describe('the scene with five failures', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('stops one phase later each time', () => {
    const after = scene.frames.filter((_, i) => i % 2 === 1);
    expect(after.map((f) => f.blocks.map((b) => b.label).join(' '))).toEqual([
      '!',
      'ok !',
      'ok ok !',
      'ok ok ok !',
      'ok ok ok ok !',
    ]);
    expect(after.map((f) => f.stats!['Look at'])).toEqual([
      'zone',
      'path',
      'certificate',
      'middlebox',
      'receiver',
    ]);
  });

  it('shows no phase while it asks', () =>
    scene.frames
      .filter((f) => f.ask)
      .forEach((f) => expect(f.blocks).toEqual([])));
});

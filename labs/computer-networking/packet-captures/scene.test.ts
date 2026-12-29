import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene } from './scene';

describe('the scene with two captures', () => {
  const at = (frame: number, deck: string) =>
    scene.frames[frame]!.blocks.filter((b) => b.deck === deck).map((b) => [
      b.label,
      b.col,
    ]);

  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('shows the same at the client, and something else at the server', () => {
    expect(at(3, 'client')).toEqual(at(5, 'client'));
    expect(at(3, 'client')).toEqual([
      ['ord', 1],
      ['ord', 3],
      ['ans', 4],
    ]);
    expect(at(3, 'server')).toEqual([
      ['ord', 3],
      ['ans', 4],
    ]);
    expect(at(5, 'server').map(([label]) => label)).toEqual([
      'ord',
      'ans',
      'ord',
      'ans',
    ]);
  });

  it('never shows the server’s capture while it asks about it', () =>
    scene.frames
      .filter((f) => f.ask)
      .forEach((f) =>
        expect(f.blocks.filter((b) => b.deck === 'server')).toEqual([]),
      ));
});

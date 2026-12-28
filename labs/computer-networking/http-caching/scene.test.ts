import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene } from './scene';

describe('the scene with a fix', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('says who answered with what', () => {
    const bob = (i: number) =>
      scene.frames[i]!.blocks.find((b) => b.id === 'copy-bob')?.label;
    expect(scene.frames.map((f) => f.stats!.Answer)).toEqual([
      'origin',
      'browser',
      'nobody asks',
      'CDN',
      'nobody asks',
      'browser',
      'origin',
      'origin',
      'nobody asks',
      'origin',
    ]);
    expect([3, 5, 6].map(bob)).toEqual(['v1', 'v1', 'v2']);
  });

  it('counts the age from the origin, also in the second cache', () =>
    expect(scene.frames[3]!.decks.map((d) => d.label)).toEqual([
      'Ann: fresh until 60 min',
      'Bob: fresh until 60 min',
      'CDN: fresh until 60 min',
      'Origin',
    ]));
});

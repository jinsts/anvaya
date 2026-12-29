import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { ZONES } from './example';
import { solve } from './model';
import { ASKED, moments, scene } from './scene';

describe('the resolver scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('gives the model’s answers', () => {
    const answers = solve(ZONES, ASKED);
    const story = moments(ASKED);
    expect(story.map((m) => m.at(-1)!.answer)).toEqual(answers);
    expect(answers.map((a) => [a.ttl, a.asked.length])).toEqual([
      [300, 3],
      [200, 0],
      [300, 1],
      [300, 1],
    ]);
  });

  it('counts every server that was asked', () =>
    expect(scene.frames.map((f) => f.stats!['servers asked'])).toEqual([
      0, 1, 2, 3, 3, 3, 4, 4, 5,
    ]));

  it('loses the address, but not the delegations', () => {
    const cached = (i: number) =>
      scene.frames[i]!.blocks.filter((b) => b.deck === 'cache').map(
        (b) => b.id,
      );
    expect(cached(6)).toContain('shop.test A');
    expect(cached(7)).toEqual([
      'test NS',
      'shop.test NS',
      'www.shop.test CNAME',
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { POSTS, PUTS, scene } from './scene';

describe('the scene about a lost answer', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('gives the client the same silence twice', () => {
    expect(POSTS.map((m) => m.status)).toEqual([null, null, 201]);
    expect(POSTS.map((m) => m.orders.length)).toEqual([0, 1, 2]);
    expect(PUTS.map((m) => [m.status, m.orders])).toEqual([
      [null, [7]],
      [204, [7]],
    ]);
  });

  it('shows as many orders as the shop has', () =>
    expect(
      scene.frames.map((f) => f.blocks.filter((b) => b.deck === 'shop').length),
    ).toEqual([0, 0, 1, 1, 1, 2, 1, 1]));
});

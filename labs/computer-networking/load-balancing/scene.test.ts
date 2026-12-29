import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { BY_CONNECTION, BY_REQUEST } from './example';
import { after, scene } from './scene';

describe('the scene with nine requests', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('counts what the balancer chose', () => {
    expect(after(BY_CONNECTION, 9).map((r) => r.length)).toEqual([7, 1, 1]);
    expect(after(BY_REQUEST, 9).map((r) => r.length)).toEqual([3, 3, 3]);
    expect(scene.frames.at(-1)!.stats).toEqual({ A: 3, B: 3, C: 3 });
  });
});

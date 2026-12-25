import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene as levelScene, walk } from './levelScene';
import { size, traverse } from './model';
import { listed, root, scene, visits } from './scene';

describe('depth-first scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('records the model’s three orders in one walk', () => {
    expect(listed('before')).toEqual(traverse(root, 'preorder').order);
    expect(listed('between')).toEqual(traverse(root, 'inorder').order);
    expect(listed('after')).toEqual(traverse(root, 'postorder').order);
    expect(visits).toHaveLength(3 * size(root));
    expect(scene.frames.at(-1)!.stats!.postorder).toBe('4 7 5 2 6 3 1');
  });
  it('opens as many calls as the model counts', () => {
    const open = scene.frames.map(
      (f) => f.blocks.filter((b) => b.deck === 'calls').length,
    );
    expect(Math.max(...open)).toBe(traverse(root, 'preorder').maxFrames);
  });
});

describe('level-order scene', () => {
  it('has no problems', () => expect(sceneProblems(levelScene)).toEqual([]));
  it('visits one node per frame', () =>
    expect(levelScene.frames).toHaveLength(walk.steps.length + 1));
});

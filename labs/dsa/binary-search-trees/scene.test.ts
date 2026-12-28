import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { height } from '../binary-trees/model';
import { LESSON_KEYS, isBst } from './model';
import { grown, hit, miss, scene } from './scene';
import { chain, mixed, scene as shapeScene } from './shapeScene';

describe('search scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('follows the model’s paths', () => {
    expect(hit).toEqual({ found: true, path: [50, 30, 40] });
    expect(miss).toEqual({ found: false, path: [50, 70, 60] });
    expect(grown.path).toEqual(miss.path);
    expect(isBst(grown.root)).toBe(true);
    // "The other four keys".
    expect(LESSON_KEYS.length - miss.path.length).toBe(4);
  });
});

describe('shape scene', () => {
  it('has no problems', () => expect(sceneProblems(shapeScene)).toEqual([]));
  it('builds a short tree and a chain', () => {
    expect([height(mixed.root), mixed.compares]).toEqual([2, 10]);
    expect([height(chain.root), chain.compares]).toEqual([6, 21]);
  });
});

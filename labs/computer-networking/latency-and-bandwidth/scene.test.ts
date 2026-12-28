import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { arrivals, scene, timing } from './scene';
import { CELLS, WINDOW, bdp, rate, scene as windowScene } from './windowScene';

describe('request scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('ends when the model does', () => {
    expect(arrivals).toHaveLength(timing.rounds.length);
    expect(arrivals.at(-1)).toBeCloseTo(timing.done, 9);
    expect(arrivals[0]).toBeGreaterThan(timing.firstByte);
  });
  it('draws a cube for every two segments', () => {
    const cubes = scene.frames.at(-1)!.blocks.length;
    expect(cubes * 2).toBe(timing.rounds.reduce((a, b) => a + b, 0));
    expect(timing.rounds.every((n) => n % 2 === 0)).toBe(true);
  });
});

describe('window scene', () => {
  it('has no problems', () => expect(sceneProblems(windowScene)).toEqual([]));
  it('is limited by the window until it covers the path', () => {
    expect(rate(1)).toBeCloseTo(1.31, 2);
    expect(rate(1, 100)).toBe(rate(1));
    expect(rate(4)).toBeLessThan(10);
    expect(rate(8)).toBe(10);
    // Seven cubes fall short of the path and eight cover it.
    expect(Math.ceil(bdp / WINDOW)).toBe(CELLS);
  });
});

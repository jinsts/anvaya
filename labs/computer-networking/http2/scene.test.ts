import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { DELIVERED, LOST, PHOTOS } from './example';
import { at, scene } from './scene';

describe('the scene with three photos', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('takes turns', () =>
    expect(PHOTOS.map((p) => p.name.at(-1)).join('')).toBe('123123123'));

  it('hands over nothing behind the gap', () => {
    for (let slot = 0; slot < PHOTOS.length; slot++) {
      const places = at(slot);
      const gap = places.indexOf('missing');
      if (gap >= 0) expect(places.slice(gap)).not.toContain('handed over');
    }
    expect(DELIVERED.map((p) => p.usable)).toEqual([0, 7, 7, 7, 7, 7, 7, 7, 8]);
    expect(LOST).toBe(1);
    expect(at(6).filter((p) => p === 'held')).toHaveLength(5);
  });
});

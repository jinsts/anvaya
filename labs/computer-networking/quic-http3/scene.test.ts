import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene } from './scene';

describe('the scene with the phone', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('finds what the model finds', () => {
    expect(scene.frames.map((f) => f.stats!.found)).toEqual([
      '–',
      'yes',
      'yes',
      '–',
      '?',
      'no',
      '?',
      'yes',
      'yes',
    ]);
    expect(scene.frames.map((f) => f.stats!['QUIC to'])).toEqual([
      ...Array<string>(7).fill('Wi-Fi'),
      'mobile',
      'mobile',
    ]);
  });
});

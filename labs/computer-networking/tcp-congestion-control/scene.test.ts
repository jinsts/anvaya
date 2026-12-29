import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { solve } from './model';
import { INITIAL, ROOM, rounds, scene } from './scene';

describe('the window scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('follows Reno and loses only what does not fit', () => {
    const story = rounds(ROOM, INITIAL, scene.frames.length);
    expect(story.map((r) => r.cwnd)).toEqual([2, 4, 8, 4, 5, 6, 7, 8, 4]);
    expect(story.map((r) => r.dropped)).toEqual([0, 0, 1, 0, 0, 0, 0, 1, 0]);
    const events = story.map((r) => (r.dropped ? 'loss' : 'acked'));
    expect(story.slice(1).map((r) => [r.cwnd, r.ssthresh])).toEqual(
      solve(events, INITIAL)
        .slice(0, -1)
        .map((s) => [s.cwnd, s.ssthresh]),
    );
    scene.frames.forEach((frame, i) => {
      const on = (deck: string) =>
        frame.blocks.filter((b) => b.deck === deck).length;
      expect(on('path') + on('dropped')).toBe(story[i]!.cwnd);
      expect(on('path')).toBeLessThanOrEqual(ROOM);
    });
  });
});

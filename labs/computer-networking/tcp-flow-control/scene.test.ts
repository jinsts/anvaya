import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { solve } from './model';
import { BUFFER, CUBE, SEGMENT, events, scene } from './scene';

describe('the window scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('shows the model’s window and buffer', () => {
    const states = [
      { held: 0, window: BUFFER },
      ...solve(BUFFER, SEGMENT, events),
    ];
    const shown = [0, 1, 3, 4, 5, 6, 7, 8].map((count) => states[count]!);
    expect(shown.map((s) => s.window)).toEqual([
      4000, 3000, 1000, 0, 0, 1000, 0, 2500,
    ]);
    scene.frames.forEach((frame, i) => {
      const bytes = (deck: string) =>
        frame.blocks.filter((b) => b.deck === deck).length * CUBE;
      expect(bytes('permits'), `step ${i + 1}`).toBe(shown[i]!.window);
      expect(bytes('buffer'), `step ${i + 1}`).toBe(shown[i]!.held);
    });
  });
});

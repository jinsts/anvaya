import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { solve } from './model';
import { MESSAGES, READS, moments, scene } from './scene';

describe('the framing scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('shows what the reader holds after every read', () => {
    const states = moments();
    expect(scene.frames.length).toBe(states.length);
    const stream = MESSAGES.flatMap((m) => [
      0,
      0,
      0,
      m.length,
      ...new TextEncoder().encode(m),
    ]);
    // The last state after 0, 1, 2, … reads is the reader's own.
    const ends = [...READS, stream.length].map((_, i) =>
      Math.min(
        READS.slice(0, i + 1).reduce((a, b) => a + b, 0) +
          (i === READS.length ? stream.length : 0),
        stream.length,
      ),
    );
    for (const read of ends) {
      const last = states.filter((s) => s.read === read).at(-1)!;
      const model = solve([stream.slice(0, read)], 100);
      expect(last.held).toBe(model.rest.length);
      expect(last.messages).toEqual(MESSAGES.slice(0, model.messages.length));
    }
    scene.frames.forEach((frame, i) =>
      expect(frame.blocks.filter((b) => b.deck === 'held').length).toBe(
        states[i]!.held,
      ),
    );
    expect(states.at(-1)).toMatchObject({ held: 0, messages: MESSAGES });
  });
});

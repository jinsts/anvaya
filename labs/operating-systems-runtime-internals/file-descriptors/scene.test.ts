import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { RECORDED } from './fds';
import { scene, states } from './scene';

it('shows the tables and offsets after each recorded step', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(RECORDED.length);
  scene.frames.forEach((f, i) => {
    const { tables } = states[i + 1]!;
    for (const deck of f.decks.filter((d) => d.id !== 'files')) {
      const slots = tables[deck.id]!;
      expect(f.blocks.filter((b) => b.deck === deck.id)).toHaveLength(
        slots.length,
      );
      for (const s of slots) {
        const link = f.links!.find((l) => l.from === `${deck.id} ${s.fd}`)!;
        expect(link.to).toBe(`description ${s.description}`);
        expect(f.blocks.find((b) => b.id === link.to)!.label).toBe(
          String(s.offset),
        );
      }
    }
  });
});

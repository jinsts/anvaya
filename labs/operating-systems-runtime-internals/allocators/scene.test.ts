import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { STEPPED } from './heap';
import { freeSlots, scene, states } from './scene';

it('shows the state after every call', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(STEPPED.length + 1);
  scene.frames.slice(1).forEach((f, k) => {
    expect(f.stats).toEqual({
      live: `${states[k]!.live} B`,
      held: `${states[k]!.held} B`,
    });
    const owners = states[k]!.pages.flatMap((p) => p.slots.filter(Boolean));
    const drawn = f.blocks.filter(
      (b) => b.state !== 'muted' && b.deck !== 'large',
    );
    expect(drawn.map((b) => b.id).sort()).toEqual(owners.sort());
  });
});

it('derives the slot the allocator really reuses', () => {
  const reuse = STEPPED.findIndex((o) => o.id === 'E');
  expect(freeSlots(reuse - 1).at(-1)!.address).toBe(states[reuse]!.address);
});

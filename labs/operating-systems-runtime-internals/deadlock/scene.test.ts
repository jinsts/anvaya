import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene } from './scene';
import { respectsOrder } from './waitfor';

/** The locks each thread takes in a chapter, in the order it takes them. */
function taken(chapter: number) {
  const order: Record<string, string[]> = { T1: [], T2: [] };
  for (const f of scene.frames.filter((x) => x.chapter === chapter))
    for (const b of f.blocks)
      if (b.id.startsWith('lock ') && b.deck !== 'free')
        if (!order[b.deck]!.includes(b.label)) order[b.deck]!.push(b.label);
  return order;
}

it('deadlocks only when the locks are taken in opposite orders', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const cycles = scene.frames.map((f) => f.stats!.cycle);
  expect(cycles.filter((c) => c !== 'none')).toEqual(['T1 → T2 → T1']);
  expect(scene.frames[cycles.indexOf('T1 → T2 → T1')]!.chapter).toBe(0);
  expect(respectsOrder(['A', 'B'], taken(1))).toEqual([]);
});

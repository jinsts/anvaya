import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { ringValues, toValues } from './model';
import { doubly, scene as ringScene, singly } from './ringScene';
import { inserted, partway, removed, scene, start } from './scene';

/** The labels in the order a frame's drawn next links give. */
function follow(frame: Frame): string[] {
  const order: string[] = [];
  let at = 'node 0';
  for (;;) {
    const slot = at.replace('node ', '');
    const link = frame.links!.find((l) => l.id === `next of ${slot}`);
    if (!link || link.to === 'node 0') return order;
    at = link.to;
    order.push(frame.blocks.find((b) => b.id === at)!.label);
    if (order.length > frame.blocks.length) throw new Error('cycle');
  }
}

it('keeps a whole list at every step', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames.map((f) => follow(f).join(' '))).toEqual([
    ...Array<string>(5).fill('12 24 36 48'),
    ...Array<string>(2).fill('12 24 30 36 48'),
    '12 24 30 48',
  ]);
  expect(partway(start, inserted, 2)).toEqual(inserted.list);
  expect(scene.frames.at(-1)!.stats).toEqual({
    'links followed': inserted.hops + removed.hops,
    'links set': inserted.writes + removed.writes,
  });
});

it('unlinks the held node from both lists', () => {
  expect(sceneProblems(ringScene)).toEqual([]);
  expect([singly.hops, singly.writes]).toEqual([3, 1]);
  expect([doubly.hops, doubly.writes]).toEqual([0, 2]);
  const ends = [4, 7].map((k) => follow(ringScene.frames[k]!).map(Number));
  expect(ends).toEqual([toValues(singly.list), ringValues(doubly.ring)]);
});

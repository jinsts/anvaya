import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { pair, scene, trio } from './scene';

const place = (time: number, chapter: number, name: string) =>
  scene.frames
    .find((f) => f.chapter === chapter && f.stats!.time === `${time} ms`)!
    .blocks.find((b) => b.label === name)!;

it('always runs the runnable task furthest to the left', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const frame of scene.frames) {
    const awake = frame.blocks.filter((b) => b.state !== 'muted');
    const next = awake.find((b) => b.state === 'active')!;
    expect(next.label).toBe(frame.stats!['runs next']);
    expect(next.col).toBe(Math.min(...awake.map((b) => b.col)));
  }
});

it('says what the model decided', () => {
  expect(pair.cpu).toEqual({ A: 18, B: 6 });
  // "A runs to the end": no other decision after 21 ms picks B.
  expect(
    pair.decisions.filter((d) => d.time >= 21).map((d) => d.picked),
  ).toEqual(['A']);
  expect(trio.waits.C).toContain(3);
  // Woken at 25 ms, C stands level with A, not where it fell asleep.
  expect(place(25, 2, 'C').col).toBe(place(25, 2, 'A').col);
  expect(place(22, 2, 'C').col).toBeLessThan(place(25, 2, 'C').col);
});

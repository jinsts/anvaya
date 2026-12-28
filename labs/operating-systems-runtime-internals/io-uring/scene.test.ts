import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { batch, calls, scene } from './scene';

it('ends both ways of reading as the model does', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const end = (c: number) => scene.frames.findLast((f) => f.chapter === c)!;
  expect(end(0).stats).toEqual({
    tick: calls.finished,
    'system calls': calls.syscalls,
  });
  expect(end(1).stats).toEqual({
    tick: batch.finished,
    'system calls': batch.syscalls,
  });
  const done = [...end(1).blocks].sort((a, b) => a.col - b.col);
  expect(done.map((b) => b.id)).toEqual(batch.order);
  expect(done.every((b) => b.deck === 'done')).toBe(true);
});

it('has the most requests in the kernel that the model counts', () => {
  const most = (c: number) =>
    Math.max(
      ...scene.frames
        .filter((f) => f.chapter === c)
        .map((f) => f.blocks.filter((b) => b.deck === 'kernel').length),
    );
  expect(most(1)).toBe(batch.peakInFlight);
  expect(most(0)).toBe(1);
});

import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { full, order, right, scene as growScene, wrong } from './growScene';
import { contents, type Ring } from './model';
import { run, scene } from './scene';

const cells = (frame: Frame, deck: string, ring: Ring) =>
  ring.buffer.map((_, col) => {
    const block = frame.blocks.find((b) => b.deck === deck && b.col === col);
    return block ? Number(block.label) : null;
  });

it('shows the ring the model holds after each operation', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(run.steps.length + 1);
  run.steps.forEach(({ ring }, k) => {
    const frame = scene.frames[k + 1]!;
    expect(cells(frame, 'ring', ring)).toEqual(ring.buffer);
    expect(frame.stats).toEqual({ head: ring.head, size: ring.size });
  });
});

it('grows both ways as the model does', () => {
  expect(sceneProblems(growScene)).toEqual([]);
  expect(order).toEqual([36, 48, 60, 72]);
  expect(cells(growScene.frames[0]!, 'old', full)).toEqual(full.buffer);
  expect(cells(growScene.frames[2]!, 'new', wrong)).toEqual(wrong.buffer);
  expect(contents(wrong)).toEqual([36, 48, null, null]);
  expect(cells(growScene.frames.at(-1)!, 'new', right)).toEqual(right.buffer);
  expect(growScene.frames.at(-1)!.stats).toEqual({
    capacity: right.buffer.length,
    size: right.size,
    copies: right.copies,
  });
});

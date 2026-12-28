import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { bytesInOrder } from './example';
import { VALUE, misread, scene } from './scene';

const memory = (frame: Frame) =>
  frame.blocks
    .filter((b) => b.deck === 'memory')
    .sort((a, b) => a.col - b.col)
    .map((b) => parseInt(b.label, 16));

it('ends each store with the model’s bytes in address order', () => {
  expect(sceneProblems(scene)).toEqual([]);
  (['little', 'big'] as const).forEach((order, i) =>
    expect(memory(scene.frames.filter((f) => f.chapter === i).at(-1)!)).toEqual(
      bytesInOrder(VALUE, 4, order),
    ),
  );
});

it('misreads big-endian bytes as DataView does with the wrong flag', () => {
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, VALUE, false);
  expect(misread).toBe(view.getUint32(0, true));
  const register = scene.frames
    .at(-1)!
    .blocks.filter((b) => b.deck === 'register')
    .sort((a, b) => a.col - b.col)
    .map((b) => b.label)
    .join('');
  expect(parseInt(register, 16)).toBe(misread);
});

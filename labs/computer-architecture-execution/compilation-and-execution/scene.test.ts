import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { parseLinked } from './relocation';
import { relocationScene } from './scene';

const file = (name: string) =>
  readFileSync(join(import.meta.dirname, 'native', name), 'utf8');
const linked = file('scale-linked.txt');
const scene = relocationScene(file('scale-object.txt'), linked);
const image = (frame: Frame) =>
  frame.blocks
    .filter((b) => b.deck === 'image')
    .map((b) => parseInt(b.label, 16));

it('ends with the bytes the real linker wrote, at any load address', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const { bytes } = parseLinked(linked, 'scale_sum');
  for (const frame of scene.frames.slice(-3))
    expect(image(frame)).toEqual(bytes);
});

it('starts from the object file’s empty displacement', () => {
  expect(scene.frames[0]!.blocks.map((b) => b.label)).toEqual([
    'e8',
    '00',
    '00',
    '00',
    '00',
  ]);
});

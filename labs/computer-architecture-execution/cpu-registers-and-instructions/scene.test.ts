import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { decode, encode } from './example';
import { OPERATION, scene, unchecked, word } from './scene';

const read = (frame: Frame, deck: string) =>
  parseInt(
    frame.blocks
      .filter((b) => b.deck === deck)
      .sort((a, b) => a.col - b.col)
      .map((b) => b.label)
      .join(''),
    16,
  );

it('packs and unpacks the codec’s own word', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const [encoded, decoded] = [0, 1].map((chapter) =>
    scene.frames.filter((f) => f.chapter === chapter).at(-1)!,
  );
  expect(read(encoded!, 'word')).toBe(word);
  for (const field of ['opcode', 'register', 'immediate'] as const)
    expect(read(decoded!, field)).toBe(OPERATION[field]);
});

it('shows why the codec refuses register 16', () => {
  expect(() => encode({ opcode: 1, register: 16, immediate: 17 })).toThrow(
    'register is outside',
  );
  expect(decode(unchecked)).toEqual({ opcode: 1, register: 0, immediate: 17 });
  expect(read(scene.frames.at(-1)!, 'word')).toBe(unchecked);
});

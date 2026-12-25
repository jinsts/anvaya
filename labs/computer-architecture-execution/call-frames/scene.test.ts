import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { parseListing } from '../reading-assembly/x86';
import { stackEvents, trackStack } from './stackPointer';
import { framesScene } from './scene';

const text = (name: string) =>
  readFileSync(
    join(import.meta.dirname, '..', 'reading-assembly', name),
    'utf8',
  );
const listings = {
  scaleO0: text('scale-O0.txt'),
  scaleO2: text('scale-O2.txt'),
  sumO0: text('sum-O0.txt'),
  sumO2: text('sum-O2.txt'),
};
const scene = framesScene(listings);
const depth = (i: number) =>
  Object.values(scene.frames[i]!.stats!)[0] as number;

it('is well formed and draws one block per word in use', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const frame of scene.frames) {
    const rsp = frame.tags!.find((t) => t.id === 'rsp')!.col;
    expect(frame.blocks).toHaveLength(rsp + 1);
    expect(Object.values(frame.stats!)[0]).toBe(8 * rsp);
  }
});

it('reaches the depths the stack-pointer model gives', () => {
  const model = (listing: string) =>
    trackStack(stackEvents(parseListing(listing)));
  // push, frame, sub 16; then call at that depth, plus its return address.
  expect([1, 2, 3].map(depth)).toEqual(model(listings.scaleO0).slice(0, 3));
  expect(depth(5)).toBe(model(listings.scaleO0)[3]! + 8);
  expect(depth(10)).toBe(0);
  expect(depth(12)).toBe(model(listings.scaleO2)[0]);
  expect(depth(14)).toBe(0);
});

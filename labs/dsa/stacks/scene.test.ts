import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { scene as bracketScene, traces } from './bracketScene';
import { scene, run } from './scene';
import { runs, scene as shrinkScene } from './shrinkScene';

const labels = (frame: Frame, deck: string) =>
  frame.blocks
    .filter((b) => b.deck === deck)
    .sort((a, b) => a.col - b.col || (a.z ?? 0) - (b.z ?? 0))
    .map((b) => b.label);

it('ends with the stack the model leaves', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const last = scene.frames.at(-1)!;
  expect(labels(last, 'new').map(Number)).toEqual(run.stack);
  expect(labels(last, 'popped').map(Number)).toEqual(run.popped);
  expect(last.stats).toEqual({
    size: run.stack.length,
    capacity: run.capacity,
    copies: run.copies,
  });
});

it('copies four values each time under the half rule', () => {
  expect(sceneProblems(shrinkScene)).toEqual([]);
  expect(runs.half.steps.map((s) => s.copied)).toEqual(Array(8).fill(4));
  expect(runs.quarter.steps.map((s) => s.copied)).toEqual([
    4,
    ...Array<number>(7).fill(0),
  ]);
  expect(shrinkScene.frames.at(-1)!.stats).toMatchObject({
    'copies, half rule': 32,
    'copies, quarter rule': 4,
  });
});

it('holds the open brackets of every step', () => {
  expect(sceneProblems(bracketScene)).toEqual([]);
  traces.forEach(({ steps }, chapter) => {
    const frames = bracketScene.frames.filter((f) => f.chapter === chapter);
    expect(frames).toHaveLength(steps.length + 1);
    steps.forEach((step, k) =>
      expect(labels(frames[k + 1]!, 'stack')).toEqual(step.stack),
    );
  });
  expect(traces[0]!.result).toEqual({ ok: true });
  expect(traces[1]!.result).toMatchObject({ kind: 'mismatch', index: 7 });
});

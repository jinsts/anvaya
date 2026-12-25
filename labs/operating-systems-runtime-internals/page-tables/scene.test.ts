import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene, WALKS } from './scene';

it('walks four accesses through the model’s tables', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const ends = scene.chapters.map((_, c) =>
    scene.frames.findLast((f) => f.chapter === c),
  );
  expect(ends.map((f) => f!.stats!.result)).toEqual([
    '0x1a3234',
    '0x24abcde',
    'fault',
    'fault',
  ]);
  expect(ends.map((f) => f!.stats!['tables read'])).toEqual(
    WALKS.map((w) => w.steps.length),
  );
});

it('stands the walker on the entry each step reads', () => {
  for (const f of scene.frames) {
    const w = f.blocks.find((b) => b.id === 'walker');
    const taken = f.stats!['tables read'] as number;
    const step = WALKS[f.chapter]!.steps[taken - 1];
    expect(w?.deck).toBe(step?.table);
    if (step) {
      const names = f.decks.find((d) => d.id === step.table)!.names!;
      expect(names[w!.col]).toBe(String(step.index));
    }
  }
});

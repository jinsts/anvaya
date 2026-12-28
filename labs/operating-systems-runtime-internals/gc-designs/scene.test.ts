import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { outcome, scene } from './scene';

it('frees what the model frees, with and without the barrier', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const swept = scene.frames.filter((f) => f.stats!.lost !== '–');
  const freed = swept.map((f) =>
    f.blocks.filter((b) => b.state === 'muted').map((b) => b.label),
  );
  expect(freed).toEqual([['C', 'D'], ['D']]);
  expect(outcome.map((o) => o.lost)).toEqual([['C'], []]);
});

it('ends each run with nothing left to scan', () => {
  for (const chapter of [0, 1]) {
    const last = scene.frames.filter((f) => f.chapter === chapter).at(-1)!;
    expect(last.stats!['to scan']).toBe(0);
    // A pointer into freed memory exists only without the barrier.
    const freed = last.blocks
      .filter((b) => b.state === 'muted')
      .map((b) => b.id);
    const dangling = last.links!.filter(
      (l) => freed.includes(l.to) && !freed.includes(l.from),
    );
    expect(dangling.map((l) => l.from)).toEqual(chapter ? [] : ['A']);
  }
});

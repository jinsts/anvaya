import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { runs, rwScene } from './rwScene';
import { PERMITS, after, scene } from './scene';
import { SEM_EXAMPLE } from './semaphore';

const on = (f: Frame, deck: string, shape?: 'pawn') =>
  f.blocks
    .filter((b) => b.deck === deck && b.shape === shape)
    .map((b) => b.label)
    .sort();

it('places workers and permits as the model counts them', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(scene.frames).toHaveLength(SEM_EXAMPLE.length + 1);
  scene.frames.forEach((f, n) => {
    const s = after(n);
    expect(on(f, 'permits')).toHaveLength(s.value);
    expect(on(f, 'using', 'pawn')).toEqual([...s.holding].sort());
    expect(on(f, 'using')).toHaveLength(s.holding.length);
    expect(on(f, 'blocked', 'pawn')).toEqual(s.waiting);
    expect(s.holding.length + s.value).toBe(PERMITS);
  });
});

it('ends each policy as the model does', () => {
  expect(sceneProblems(rwScene)).toEqual([]);
  [0, 1].forEach((c) => {
    const f = rwScene.frames.findLast((x) => x.chapter === c)!;
    const end = runs[c]!.at(-1)!;
    expect(on(f, 'inside', 'pawn')).toEqual(
      [...end.readers, ...(end.writer ? [end.writer] : [])].sort(),
    );
    expect(on(f, 'queue', 'pawn')).toEqual(end.queued);
  });
});

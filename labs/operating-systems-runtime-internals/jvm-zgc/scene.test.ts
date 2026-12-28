import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { runs, scene } from './scene';
import { EXAMPLE, summarizeZ } from './zgclog';

it('shows every pause of the log, and their sum', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(runs.map((r) => r.length)).toEqual([20, 80]);
  const all = summarizeZ(EXAMPLE);
  const ends = [0, 1].map((c) =>
    scene.frames.filter((f) => f.chapter === c).at(-1)!,
  );
  expect(ends.map((f) => f.stats!.pauses)).toEqual([3, 5]);
  const sum = ends.reduce(
    (s, f) => s + parseFloat(String(f.stats!['stopped for'])),
    0,
  );
  expect(sum).toBeCloseTo(all.totalMs, 9);
  // "None is longer than the very first."
  const major = runs[1]!.pauses.map((p) => p.ms);
  expect(Math.max(...major)).toBe(major[0]);
});

it('never stops the program for a whole cell', () => {
  for (const f of scene.frames) {
    const on = (deck: string) => f.blocks.filter((b) => b.deck === deck).length;
    expect(on('program')).toBe(on('zgc'));
  }
});

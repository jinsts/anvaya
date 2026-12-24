import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { traceTlb, traceTlbSlots, twoPasses } from './accessTime';
import { LOOPS, scene } from './scene';

it('keeps slots that agree with the hit-or-miss trace', () => {
  // Every loop size and TLB size up to 6, plus an uneven sequence.
  const traces = [1, 2, 3, 4, 5, 6].map(twoPasses);
  traces.push([0, 1, 0, 2, 3, 0, 4, 1, 0, 2]);
  for (const pages of traces)
    for (let entries = 1; entries <= 6; entries++) {
      const steps = traceTlbSlots(pages, entries);
      expect(steps.map((s) => s.result)).toEqual(traceTlb(pages, entries));
      steps.forEach((s, i) => {
        const before = steps[i - 1]?.slots ?? [];
        expect(before.includes(s.page)).toBe(s.result === 'hit');
        expect(s.slots[s.slot]).toBe(s.page);
      });
    }
});

it('ends each loop with the model’s counts', () => {
  expect(sceneProblems(scene)).toEqual([]);
  LOOPS.forEach((pages, chapter) => {
    const results = traceTlb(twoPasses(pages), 4);
    expect(
      scene.frames.filter((f) => f.chapter === chapter).at(-1)!.stats,
    ).toEqual({
      reads: 2 * pages,
      hits: results.filter((r) => r === 'hit').length,
      misses: results.filter((r) => r === 'miss').length,
    });
  });
});

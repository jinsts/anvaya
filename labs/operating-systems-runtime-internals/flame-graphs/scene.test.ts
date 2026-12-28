import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { PLACE, SAMPLES, graph, hot, scene } from './scene';

it('stands every sample inside the model’s rectangles', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect([...PLACE.values()].sort((a, b) => a - b)).toEqual(
    SAMPLES.map((_, i) => i),
  );
  for (const r of graph.rects) {
    const inside = SAMPLES.filter((s, i) => {
      const at = PLACE.get(i)!;
      return (
        s.split(';')[r.depth] === r.name &&
        at >= r.start &&
        at < r.start + r.width
      );
    });
    expect(inside).toHaveLength(r.width);
  }
  expect(hot[0]).toEqual({ name: 'escape', self: 4 });
});

import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { traversal } from './traversal';
import { READS, traversalScene } from './traversalScene';

it('shows whole lines and counts each once', () => {
  expect(sceneProblems(traversalScene)).toEqual([]);
  for (const frame of traversalScene.frames)
    expect(frame.blocks).toHaveLength(
      4 * (frame.stats!['lines fetched'] as number),
    );
  (['rows', 'columns'] as const).forEach((order, chapter) => {
    const visits = traversal(4, 8, 4, 16, order).slice(0, READS);
    const last = traversalScene.frames
      .filter((f) => f.chapter === chapter)
      .at(-1)!;
    expect(last.stats!['lines fetched']).toBe(
      new Set(visits.map((v) => v.line)).size,
    );
  });
});

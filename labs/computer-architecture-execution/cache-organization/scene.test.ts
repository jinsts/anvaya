import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { read, simulateCache, summarize } from './example';
import { ORGANIZATIONS, READS, scene } from './scene';

it('ends each organization with the simulator’s counts and contents', () => {
  expect(sceneProblems(scene)).toEqual([]);
  ORGANIZATIONS.forEach(({ sets, ways }, chapter) => {
    const steps = simulateCache(READS.map(read), { lineBytes: 16, sets, ways });
    const { hits, misses } = summarize(steps);
    const last = scene.frames.filter((f) => f.chapter === chapter).at(-1)!;
    expect(last.stats).toEqual({ hits, misses });
    const cached = steps
      .at(-1)!
      .lines.flatMap((row, s) =>
        row.flatMap((line, way) =>
          line ? [`set ${s} ${way} B${line.block}`] : [],
        ),
      );
    expect(
      last.blocks
        .filter((b) => b.deck !== 'core')
        .map((b) => `${b.deck} ${b.col} ${b.label}`),
    ).toEqual(cached);
  });
});

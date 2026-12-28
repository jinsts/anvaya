import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { moments, pauses, regions, scene } from './scene';

it('holds the heap size of the log before and after every pause', () => {
  expect(sceneProblems(scene)).toEqual([]);
  moments.forEach((m, i) => {
    expect(m.kind).toBe(pauses[i]!.kind);
    expect(m.before).toHaveLength(regions(pauses[i]!.beforeMb));
    expect(m.after).toHaveLength(regions(pauses[i]!.afterMb));
  });
});

it('copies into regions that were free, and frees old ones only when mixed', () => {
  for (const { kind, before, after } of moments) {
    for (const r of after) {
      const was = before.find((b) => b.id === r.id)!;
      if (was.cell !== r.cell)
        expect(before.some((b) => b.cell === r.cell)).toBe(false);
    }
    const gone = before.filter(
      (b) => b.kind === 'O' && !after.some((a) => a.id === b.id),
    );
    expect(gone.every((r) => r.garbage)).toBe(true);
    expect(gone.length > 0).toBe(kind === 'mixed');
  }
  const mixed = pauses.find((p) => p.kind === 'mixed')!;
  expect(mixed.pauseMs).toBe(Math.max(...pauses.map((p) => p.pauseMs)));
});

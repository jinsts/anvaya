import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE } from './use';
import { height, result, scene } from './scene';

it('shows the model’s readings and verdicts', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const verdicts = scene.frames.filter((f) => f.stats!.checking !== '–');
  for (const f of verdicts) {
    const i = ['cpu', 'mem', 'disk', 'net'].indexOf(String(f.stats!.checking));
    if (f.stats!.verdict !== '–')
      expect(f.stats!.verdict).toBe(result.checks[i]!.verdict);
    const cubes = f.blocks.filter((b) => b.deck === 'intervals').length;
    expect(cubes).toBe(
      EXAMPLE[i]!.utilization.reduce((n, u) => n + height(u), 0),
    );
  }
  const last = scene.frames.at(-1)!;
  expect(last.stats!.verdict).toBe('errors');
  expect(last.blocks.filter((b) => b.deck === 'errors')).toHaveLength(
    EXAMPLE.reduce((n, r) => n + r.errors, 0),
  );
});

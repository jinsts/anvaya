import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { CASES, ISSUING, ROOT, SHOP } from './example';
import { solve } from './model';
import { OTHER, path, scene, trusted } from './scene';

describe('the path scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('builds the model’s path, one certificate at a time', () => {
    expect(trusted).toBe(true);
    expect(path).toEqual([SHOP, ISSUING, ROOT]);
    const found = scene.frames.map((f) =>
      f.blocks.filter((b) => b.deck === 'path').map((b) => b.label),
    );
    const names = path.map((c) => c.subject);
    expect(found).toEqual(
      [0, 1, 2, 3, 3, 3, 3, 3].map((n) => names.slice(0, n)),
    );
  });

  it('shows the model’s verdicts, whatever else is in the store', () => {
    const verdict = ({ sent, name, today }: (typeof CASES)['complete']) =>
      solve(sent, name, today, [OTHER, ROOT]);
    expect(verdict(CASES.complete)).toEqual({
      path: path.map((c) => c.subject),
    });
    expect(verdict(CASES.late)).toEqual({ error: 'expired', at: 0 });
    expect(scene.frames.map((f) => f.stats!.verdict)).toEqual([
      ...Array(6).fill('open'),
      'accepted',
      'expired',
    ]);
    // The dates that the texts name.
    expect(SHOP.to).toBe('2026-07-31');
    expect(CASES.late.today).toBe('2026-08-01');
  });
});

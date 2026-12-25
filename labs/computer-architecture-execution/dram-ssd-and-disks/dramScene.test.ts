import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { dramAccesses } from './devices';
import { SEQUENCE, accesses, dramScene } from './dramScene';

it('spends what the tested model charges, in the same order', () => {
  expect(sceneProblems(dramScene)).toEqual([]);
  expect(accesses.map((a) => a.kind)).toEqual([
    'row empty',
    'row hit',
    'row conflict',
    'row conflict',
  ]);
  const spent = dramScene.frames.map((f) => f.stats!['time units'] as number);
  expect(spent).toEqual([...spent].sort((a, b) => a - b));
  expect(spent.at(-1)).toBe(accesses.reduce((n, a) => n + a.cycles, 0));
});

it('claims a one-row cost that the model confirms', () => {
  const same = dramAccesses(
    SEQUENCE.map(() => 0),
    { cas: 4, rcd: 4, rp: 4 },
  ).reduce((n, a) => n + a.cycles, 0);
  expect(dramScene.frames.at(-1)!.text).toContain(`taken ${same}.`);
});

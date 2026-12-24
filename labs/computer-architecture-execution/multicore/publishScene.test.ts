import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { messagePassing } from './models';
import { INTENDED, REORDERED, publishScene, state } from './publishScene';

const outcome = (run: typeof INTENDED) => {
  const { r1, r2 } = state(run, run.length).registers;
  return `r1=${r1}, r2=${r2}`;
};
const allows = (synchronized: boolean, run: typeof INTENDED) =>
  messagePassing(synchronized).some((o) => o.outcome === outcome(run));

it('shows runs the model allows, and forbids the stale one when ordered', () => {
  expect(sceneProblems(publishScene)).toEqual([]);
  expect(outcome(INTENDED)).toBe('r1=1, r2=42');
  expect(outcome(REORDERED)).toBe('r1=1, r2=0');
  expect(allows(false, INTENDED)).toBe(true);
  expect(allows(true, INTENDED)).toBe(true);
  expect(allows(false, REORDERED)).toBe(true);
  expect(allows(true, REORDERED)).toBe(false);
});

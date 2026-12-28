import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { predict } from './predictor';
import { OUTCOMES, scene } from './scene';

it('follows both predictors through the loop stream', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(OUTCOMES.map((o) => (o ? 'T' : 'N')).join('')).toBe('TTTTTNTT');
  const wrong = (kind: 'one-bit' | 'two-bit') =>
    predict(OUTCOMES, kind).filter((s) => !s.correct).length;
  const end = (chapter: number) =>
    scene.frames.filter((f) => f.chapter === chapter).at(-1)!.stats!.wrong;
  expect(end(1)).toBe(wrong('two-bit'));
  expect(end(2)).toBe(wrong('one-bit'));
  expect(wrong('one-bit')).toBe(wrong('two-bit') + 1);
});

it('says the states the counter really reaches', () => {
  // The texts name states 2, 3, 3 while learning and 2, then 3, at the exit.
  const states = predict(OUTCOMES, 'two-bit').map((s) => s.next);
  expect(states).toEqual([2, 3, 3, 3, 3, 2, 3, 3]);
});

import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { BOOKING, LOCKED_BOOKING, canRun, outcomeOf } from './race';
import { BAD, GOOD, after, blocked, scene } from './scene';

it('runs both programs to the end by the model’s rules', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(outcomeOf(BOOKING, after(BOOKING, BAD))).toBe(
    'bookedA=1 bookedB=1 seats=0',
  );
  const good = after(LOCKED_BOOKING, GOOD);
  expect(outcomeOf(LOCKED_BOOKING, good)).toBe('bookedA=1 bookedB=0 seats=0');
  expect([0, 1].some((t) => canRun(LOCKED_BOOKING, good, t))).toBe(false);
});

it('shows B stopped by the lock only when the model stops it', () => {
  expect(blocked).toBe(true);
  expect(scene.frames.filter((f) => f.chapter === 1).at(-1)!.stats).toEqual({
    'seats left': 0,
    'bookings made': 1,
  });
});

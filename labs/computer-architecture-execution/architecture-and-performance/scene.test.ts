import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { amdahl } from './example';
import { CORES, PARALLEL, SERIAL, finish, scene } from './scene';

const total = SERIAL + PARALLEL;

it('ends where Amdahl’s law says for every core count', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const cores of CORES)
    expect(total / finish(cores)).toBeCloseTo(amdahl(SERIAL / total, cores));
  expect(amdahl(SERIAL / total, 1e12)).toBeCloseTo(4);
});

it('draws every unit of work once and stops at the finish time', () => {
  for (const frame of scene.frames) {
    // The last frame shows the limit: only the serial part is left.
    expect(frame.blocks).toHaveLength(frame.chapter === 2 ? SERIAL : total);
    expect(Math.max(...frame.blocks.map((b) => b.col)) + 1).toBe(
      frame.stats!.time,
    );
  }
});

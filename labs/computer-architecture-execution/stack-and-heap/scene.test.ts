import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { STORY, STORY_STACK_LIMIT, traceLifetimes } from './trace';
import { scene } from './scene';

it('replays the tested story, one frame per event', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const states = traceLifetimes(
    STORY.map((s) => s.event),
    STORY_STACK_LIMIT,
  ).slice(1);
  expect(scene.frames.map((f) => Object.values(f.stats!))).toEqual(
    states.map((s) => [s.stackBytes, s.heapBytes]),
  );
});

it('keeps the buffer after makeBuffer returns and marks the dangling handle', () => {
  const [, , , returned, freed, cleared] = scene.frames;
  expect(returned!.links).toMatchObject([
    { from: 'frame main', to: 'object 1', label: 'data' },
  ]);
  expect(freed!.links![0]!.label).toBe('dangling');
  expect(cleared!.links).toEqual([]);
});

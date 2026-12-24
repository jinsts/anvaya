import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { events, scene } from './scene';

it('tells the model’s events in order', () => {
  expect(sceneProblems(scene)).toEqual([]);
  // The events the frames are pinned to, so that a changed model fails here.
  expect(
    [0, 1, 2, 3, 4, 6, 7, 8, 9, 12, 14, 15, 16].map(
      (i) => `${events[i]!.process} ${events[i]!.kind}`,
    ),
  ).toEqual([
    'P1 fork',
    'P1 wait',
    'P2 exec',
    'P2 exit',
    'P1 reap',
    'P1 wait',
    'P3 exec failed',
    'P3 exit',
    'P1 reap',
    'P4 fork',
    'P5 adopt',
    'P5 exit',
    'P1 reap',
  ]);
  expect(events[8]!.text).toContain('status 127');
});

it('ends with only init and the launcher', () => {
  expect(scene.frames.at(-1)!.blocks.map((b) => b.id)).toEqual([
    'init',
    'process P1',
  ]);
});

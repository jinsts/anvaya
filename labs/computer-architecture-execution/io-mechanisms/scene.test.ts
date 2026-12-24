import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { advance } from './example';
import { refused, scene } from './scene';

it('follows the model’s phases and owners', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const path = scene.frames.map((f) => `${f.stats!.request} ${f.stats!.owner}`);
  expect([...new Set(path)]).toEqual([
    'ready host',
    'in-flight device',
    'completed device',
  ]);
  expect(path.at(-1)).toBe('ready host');
});

it('answers the timeout question as the protocol does', () => {
  const ready = { phase: 'ready', capacity: 8, transferred: 0 } as const;
  const flying = advance(ready, { type: 'submit' });
  expect(refused(flying, { type: 'reclaim' })).toBe(true);
  expect(refused(flying, { type: 'complete', bytes: 4 })).toBe(false);
  expect(scene.frames.find((f) => f.ask)!.ask!.answer).toBe('No');
});

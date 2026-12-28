import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { mesaScene, moments } from './mesaScene';
import { mesa } from './queue';
import { ASKED, queueScene, states } from './scene';

const scene = queueScene(
  readFileSync(join(import.meta.dirname, 'buffer.c'), 'utf8'),
);

it('shows every step of the lock trace beside its line of buffer.c', () => {
  expect(sceneProblems(scene)).toEqual([]);
  scene.frames.forEach((f, i) => {
    const s = states[i]!;
    for (const [thread, place] of Object.entries(s.places))
      expect(f.blocks.find((b) => b.id === thread)!.deck).toBe(place);
    expect(
      f.blocks.filter((b) => b.deck === 'queue').map((b) => b.label),
    ).toEqual(s.queue);
  });
  const lines = scene.listings!.flatMap((l) => l.lines.map(([id]) => id));
  for (const op of ['put', 'take'])
    for (const action of ['check', 'wait', 'move', 'signal'])
      expect(lines.filter((id) => id === `${op} ${action}`)).toHaveLength(1);
});

it('asks once, before the event it is about', () => {
  const asking = scene.frames.filter((f) => f.ask);
  expect(asking).toHaveLength(1);
  expect(asking[0]!.chapter).toBe(ASKED - 1);
  expect(asking[0]!.ask!.answer).toBe('C2');
});

it('ends the Mesa scene as the model does', () => {
  expect(sceneProblems(mesaScene)).toEqual([]);
  expect(mesa('if').at(-1)).toMatch(/underflow/);
  expect(mesa('while').at(-1)).toMatch(/waits$/);
  const end = (c: number) => moments.filter((m) => m.chapter === c).at(-1)!;
  expect(end(0)).toMatchObject({ C1: 'lock', items: 0 });
  expect(end(1)).toMatchObject({ C1: 'asleep', items: 0 });
  for (const m of moments)
    expect([m.C1, m.C2, m.P].filter((p) => p === 'lock').length).toBeLessThan(
      2,
    );
});

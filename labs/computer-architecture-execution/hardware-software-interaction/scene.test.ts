import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene } from './scene';

it('resumes each kind of entry where the model says', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const resumed = [0, 1, 2].map((chapter) => {
    const last = scene.frames.filter((f) => f.chapter === chapter).at(-1)!;
    const cpu = last.blocks.find((b) => b.id === 'cpu')!;
    expect(cpu.deck).toBe('user');
    return Number(last.decks[0]!.names![cpu.col]);
  });
  // syscall, fault, interrupt: as example.test.ts checks for the model.
  expect(resumed).toEqual([13, 12, 12]);
});

import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { PROGRAMS, schedule } from './pipeline';
import { scene } from './scene';

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const runs = ['reordered', 'load-use', 'branch'].map((id) =>
  schedule(PROGRAMS.find((p) => p.id === id)!.program, { forwarding: true }),
);

it('puts every working instruction in the stage the schedule gives', () => {
  expect(sceneProblems(scene)).toEqual([]);
  for (const frame of scene.frames) {
    const run = runs[frame.chapter]!;
    const cycle = frame.stats!.cycle as number;
    run.rows.forEach((row, r) => {
      const cell = row.cells[cycle - 1];
      const piece = frame.blocks.find(
        (b) => b.id === `instruction ${frame.chapter} ${r}`,
      );
      if (!cell || cell === 'flushed') expect(piece).toBeUndefined();
      else if (cell === 'stall') expect(piece!.tone).toBe('amber');
      else expect(STAGES[piece!.col]).toBe(cell);
    });
  }
});

it('runs each program to its end and draws the one bubble', () => {
  runs.forEach((run, chapter) => {
    const last = scene.frames.filter((f) => f.chapter === chapter).at(-1)!;
    expect(last.stats).toEqual({ cycle: run.cycles, finished: run.completed });
  });
  const stalled = scene.frames.find((f) => f.text.startsWith('add waits'))!;
  expect(stalled.blocks.find((b) => b.label === 'bubble')!.col).toBe(2);
});

it('claims a saving that a schedule without the branch confirms', () => {
  const { program } = PROGRAMS.find((p) => p.id === 'branch')!;
  const direct = schedule(
    program
      .filter((_, i) => i !== 2 && i !== 3)
      .map((instruction) => ({
        ...instruction,
        taken: false,
      })),
    { forwarding: true },
  );
  expect(runs[2]!.cycles - direct.cycles).toBe(runs[2]!.flushed);
});

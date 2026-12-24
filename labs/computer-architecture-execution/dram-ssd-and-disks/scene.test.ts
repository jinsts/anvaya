import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { ftlScenario } from './devices';
import { scene } from './scene';

const pages = (frame: Frame) =>
  frame.blocks.map((b) => [b.deck, b.col, b.label, b.state === 'muted']);

it('shows the model’s flash state after each stage', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const { shots } = ftlScenario();
  for (const [frame, { state }] of [
    [scene.frames[2]!, shots[0]!],
    [scene.frames[4]!, shots[1]!],
    [scene.frames.at(-1)!, shots[2]!],
  ] as const) {
    expect(pages(frame)).toEqual(
      state.blocks.flatMap((block, b) =>
        block.flatMap((p, col) =>
          p.state === 'erased'
            ? []
            : [[`block ${b}`, col, String(p.page), p.state === 'invalid']],
        ),
      ),
    );
    expect(Object.values(frame.stats!)).toEqual([
      state.hostWrites,
      state.flashWrites,
      state.erases,
    ]);
  }
});

it('moves the saved page rather than drawing a new one', () => {
  const at = (frame: Frame) =>
    frame.blocks.find((b) => b.label === '3' && b.state !== 'muted')!;
  const [waiting, copied] = scene.frames.slice(-4);
  expect(at(copied!).id).toBe(at(waiting!).id);
  expect(at(copied!).deck).not.toBe(at(waiting!).deck);
});

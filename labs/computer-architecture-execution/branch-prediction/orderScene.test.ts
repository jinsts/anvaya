import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { ROB_PROGRAM, reorderBuffer } from './predictor';
import { orderScene } from './orderScene';

it('commits in program order in both modes, at the model’s cycles', () => {
  expect(sceneProblems(orderScene)).toEqual([]);
  for (const frame of orderScene.frames) {
    const committed = frame.blocks
      .filter((b) => b.deck === 'committed')
      .map((b) => b.col);
    expect(committed).toEqual(committed.map((_, i) => i));
    expect(committed).toHaveLength(frame.stats!.committed as number);
  }
  const ends = [3, orderScene.frames.length - 1].map(
    (i) => orderScene.frames[i]!.stats!.cycle,
  );
  expect(ends).toEqual(
    (['in-order', 'out-of-order'] as const).map(
      (mode) => reorderBuffer(ROB_PROGRAM, mode).cycles,
    ),
  );
});

it('says what really runs in the cycles it describes', () => {
  const running = (text: string) =>
    orderScene.frames
      .find((f) => f.text.startsWith(text))!
      .blocks.filter((b) => b.deck === 'units')
      .map((b) => b.label);
  expect(running('Issued in order')).toEqual(['ld']);
  expect(running('sub starts')).toEqual(['ld', 'mul', 'sub']);
  expect(running('The last instruction, and')).toEqual(['ld', 'and']);
  expect(running('The load commits')).toEqual(['add']);
});

import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { transferTimeline } from './notification';
import { WORDS, scene } from './scene';

it('charges the CPU what the tested timeline charges', () => {
  expect(sceneProblems(scene)).toEqual([]);
  (['pio', 'dma'] as const).forEach((mechanism, chapter) => {
    const { cpu, cpuBusy } = transferTimeline(WORDS, mechanism);
    const last = scene.frames.filter((f) => f.chapter === chapter).at(-1)!;
    expect(Object.values(last.stats!)).toEqual([cpu.length, cpuBusy]);
  });
  // The text says a longer transfer costs the CPU no more with DMA.
  expect(transferTimeline(400, 'dma').cpuBusy).toBe(
    transferTimeline(WORDS, 'dma').cpuBusy,
  );
});

it('never puts a word on the CPU while the DMA engine works', () => {
  for (const frame of scene.frames.filter((f) => f.chapter === 1))
    expect(
      frame.blocks.some((b) => b.deck === 'cpu' && b.id.startsWith('word')),
    ).toBe(false);
});

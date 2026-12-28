import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { ROUNDS, timingScene } from './scene';

const json = readFileSync(join(import.meta.dirname, 'timing.json'), 'utf8');
const scene = timingScene(json);

it('stacks every recorded run in the column its time belongs to', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const { records } = JSON.parse(json) as {
    records: { state: string; round: number; nsPerElement: number }[];
  };
  const last = scene.frames.at(-1)!;
  expect(last.blocks).toHaveLength(2 * ROUNDS);
  for (const block of last.blocks) {
    const [state, round] = block.id.split(' ');
    const { nsPerElement } = records.find(
      (r) => r.state === state && r.round === Number(round),
    )!;
    const from = Number(last.decks[0]!.names![block.col]);
    expect(nsPerElement).toBeGreaterThanOrEqual(from);
    expect(nsPerElement).toBeLessThan(from + 0.05);
  }
});

it('says that the two kinds of run overlap, as they do', () => {
  expect(scene.frames.find((f) => f.ask)!.ask!.answer).toMatch(/^No/);
});

import { expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { LESSON_BUCKETS, LESSON_WORDS, buildTable, hashString } from './model';
import { after, before, scene as resizeScene, visits } from './resizeScene';
import { lookups, scene } from './scene';

const chains = (frame: Frame, deck: string, count: number) =>
  Array.from({ length: count }, (_, i) =>
    frame.blocks
      .filter((b) => b.deck === `${deck} ${i}`)
      .sort((a, b) => (a.z ?? 0) - (b.z ?? 0))
      .map((b) => b.label),
  );

it('fills the buckets and compares as the model does', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const { buckets } = buildTable(LESSON_WORDS, LESSON_BUCKETS, hashString);
  for (const frame of scene.frames.filter((f) => f.chapter > 0))
    expect(chains(frame, 'bucket', LESSON_BUCKETS)).toEqual(buckets);
  expect(lookups).toEqual([
    { found: true, bucket: 2, comparisons: 2 },
    { found: false, bucket: 2, comparisons: 2 },
  ]);
  for (const [i, { comparisons }] of lookups.entries())
    expect(
      scene.frames.filter((f) => f.chapter === i + 1).at(-1)!.stats!
        .comparisons,
    ).toBe(comparisons);
});

it('moves every key to its new bucket', () => {
  expect(sceneProblems(resizeScene)).toEqual([]);
  expect(visits).toEqual(['map', 'array', 'set', 'list', 'key']);
  expect(chains(resizeScene.frames[0]!, 'old bucket', 4)).toEqual(
    before.buckets,
  );
  expect(chains(resizeScene.frames.at(-1)!, 'new bucket', 8)).toEqual(
    after.buckets,
  );
  for (const frame of resizeScene.frames) expect(frame.blocks).toHaveLength(5);
});

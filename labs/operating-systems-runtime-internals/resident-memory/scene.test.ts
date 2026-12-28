import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { EXAMPLE, PAGE_KIB, usage } from './rss';
import { after, NAMES, scene } from './scene';

const kib = (f: (typeof scene.frames)[number]) =>
  Object.values(f.stats!).map((v) => parseInt(String(v), 10));

it('bills each process as the model does', () => {
  expect(sceneProblems(scene)).toEqual([]);
  const u = usage(EXAMPLE);
  const last = (c: number) => scene.frames.findLast((f) => f.chapter === c)!;
  expect(kib(last(1))).toEqual(NAMES.map((n) => u[n]!.rss));
  expect(kib(last(2))).toEqual(NAMES.map((n) => u[n]!.pss));
  expect(kib(last(3))).toEqual(NAMES.map((n) => u[n]!.uss));
  expect(kib(last(4)).slice(0, 2)).toEqual([
    after.launcher!.pss,
    after.worker1!.pss,
  ]);
  expect(after.launcher!.pss).toBeGreaterThan(u.launcher!.pss);
});

it('draws each page in RAM exactly once', () => {
  const pages = scene.frames[0]!.blocks.filter((b) => b.shape !== 'pawn');
  expect(pages.length * PAGE_KIB).toBe(kib(scene.frames[0]!)[0]);
});

it('lights exactly the pages RSS counts', () => {
  scene.frames
    .filter((f) => f.chapter === 1)
    .forEach((f, i) => {
      const lit = f.blocks.filter(
        (b) => b.state === 'active' && b.shape !== 'pawn',
      );
      expect(lit.map((b) => b.id).sort()).toEqual(
        [...EXAMPLE[NAMES[i]!]!].sort(),
      );
    });
});

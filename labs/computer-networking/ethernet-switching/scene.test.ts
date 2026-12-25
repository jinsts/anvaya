import { describe, expect, it } from 'vitest';
import { sceneProblems, type Frame } from '../../../src/lib/scene';
import { stormCopies, stormHops } from './model';
import { moved, scene as movedScene, silent } from './movedScene';
import { scene, steps } from './scene';
import { LOOP, TREE, scene as stormScene } from './stormScene';

const cols = (frame: Frame, deck: string) =>
  frame.blocks.filter((b) => b.deck === deck).map((b) => b.col + 1);

describe('learning scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('sends each frame to the ports the model chooses', () => {
    const shown = scene.frames
      .map((f) => cols(f, 'hosts'))
      .filter((ports) => ports.length);
    expect(shown).toEqual(steps.slice(0, 5).map((s) => [...s.out]));
    expect(steps[5]!.decision).toBe('filter');
    expect(cols(scene.frames.at(-1)!, 'hosts')).toEqual([]);
  });
  it('ends with every host in the table', () =>
    expect(cols(scene.frames.at(-1)!, 'table')).toEqual([1, 2, 3, 4, 4]));
});

describe('moved host scene', () => {
  it('has no problems', () => expect(sceneProblems(movedScene)).toEqual([]));
  it('loses one frame, then finds A by its own frame', () =>
    expect(moved.slice(6).map((s) => [s.decision, ...s.out])).toEqual([
      ['forward', 1],
      ['forward', 2],
      ['forward', 4],
    ]));
  it('finds a silent A by flooding once its entry has aged out', () => {
    const last = silent.at(-1)!;
    expect(last.expired).toHaveLength(4);
    expect(last.table).toHaveLength(1);
    expect([last.decision, ...last.out]).toEqual(['flood', 1, 3, 4]);
  });
});

describe('storm scene', () => {
  it('has no problems', () => expect(sceneProblems(stormScene)).toEqual([]));
  it('counts the copies stormCopies counts, for any links', () => {
    const full = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ] as const;
    for (const [n, links] of [
      [3, LOOP],
      [3, TREE],
      [4, full],
    ] as const)
      expect(stormHops(links, 0, 5).map((h) => h.length)).toEqual(
        stormCopies(n, links, 0, 5),
      );
  });
  it('is back at the first switch after three hops', () =>
    expect(stormHops(LOOP, 0, 3)[2]!.map((c) => c.to)).toEqual([0, 0]));
});

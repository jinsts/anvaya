import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { run as cyclic, scene as cycleScene } from './cycleScene';
import { digraph, LESSON_EDGES, LESSON_N, respectsEdges } from './model';
import { run, scene, stateAfter } from './scene';

const onDeck = (frame: (typeof scene.frames)[number], deck: string) =>
  frame.blocks.filter((b) => b.deck === deck).map((b) => Number(b.label));

describe('search scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('replays the model’s events', () => {
    expect(stateAfter(run, run.events.length)).toEqual({
      open: [],
      finished: run.postorder,
    });
    run.events.forEach((event, i) =>
      expect(stateAfter(run, i + 1).open).toHaveLength(event.depth),
    );
    const deepest = scene.frames.map((f) => onDeck(f, 'stack').length);
    expect(Math.max(...deepest)).toBe(run.maxDepth);
  });
  it('ends with an order that respects every edge', () =>
    expect(
      respectsEdges(
        digraph(LESSON_N, LESSON_EDGES),
        onDeck(scene.frames.at(-1)!, 'finished'),
      ),
    ).toBe(true));
});

describe('cycle scene', () => {
  it('has no problems', () => expect(sceneProblems(cycleScene)).toEqual([]));
  it('says what the model does', () => {
    expect(cyclic.preorder).toEqual([0, 1, 3, 5, 2]);
    expect(cyclic.events.at(-1)).toMatchObject({
      kind: 'cycle',
      vertex: 3,
      from: 2,
    });
    expect(cyclic.cycle).toEqual([3, 5, 2]);
  });
});

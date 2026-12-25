import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { late, moments, scene as lateScene } from './lateScene';
import { bfs } from './model';
import { graph, path, run, scene } from './scene';
import { run as starts, scene as startsScene } from './startsScene';

describe('search scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('says what the model does', () => {
    expect(run.order).toEqual([0, 1, 2, 3, 6, 4, 5]);
    expect(run.steps.map((s) => s.discovered)).toEqual([
      [1, 2],
      [3],
      [6],
      [4],
      [5],
      [],
      [],
    ]);
    expect(path).toEqual([0, 2, 6, 5]);
    // 6 is nearer to 0 than 4, as the answer says.
    expect([run.distance[6], run.distance[4]]).toEqual([2, 3]);
  });
});

describe('two starts', () => {
  it('has no problems', () => expect(sceneProblems(startsScene)).toEqual([]));
  it('says what the model does', () => {
    expect(starts.steps.map((s) => s.discovered)).toEqual([
      [1, 2],
      [6, 4],
      [3],
      [],
      [],
      [],
      [],
    ]);
    expect(starts.distance[4]).toBe(1);
    // 3 is two edges from either start.
    expect([bfs(graph, 0).distance[3], bfs(graph, 5).distance[3]]).toEqual([
      2, 2,
    ]);
  });
});

describe('late marking', () => {
  it('has no problems', () => expect(sceneProblems(lateScene)).toEqual([]));
  it('replays the model’s queue', () => {
    expect(moments.filter((m) => !m.skipped).map((m) => m.vertex)).toEqual(
      late.order,
    );
    expect(moments.at(-1)!.waiting).toEqual([]);
    expect(Math.max(...moments.map((m) => m.waiting.length))).toBe(
      late.maxQueue,
    );
    expect(late.queued).toEqual([0, 1, 2, 3, 3, 6, 4, 5, 5]);
    expect(run.enqueues).toBe(7);
  });
});

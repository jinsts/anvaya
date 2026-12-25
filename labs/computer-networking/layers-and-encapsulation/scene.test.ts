import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { HEADERS } from './encapsulation';
import { REQUEST, scene } from './scene';
import { REPLY, plain, scene as splitScene, tunnel } from './splitScene';

describe('request scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('wraps, forwards and unwraps the same request', () => {
    const bytes = scene.frames.map((f) => f.stats!.bytes as number);
    const headers = HEADERS.reduce((sum, h) => sum + h.bytes, 0);
    expect(Math.max(...bytes)).toBe(REQUEST + headers);
    expect(bytes[0]).toBe(REQUEST);
    expect(bytes.at(-1)).toBe(REQUEST);
  });
  it('replaces only the Ethernet header at the router', () => {
    const ids = (i: number) => scene.frames[i]!.blocks.map((b) => b.id);
    expect(ids(4)).toEqual(['eth', 'ip', 'tcp', 'app']);
    expect(ids(6)).toEqual(['eth2', 'ip', 'tcp', 'app']);
  });
  it('spends one hop', () =>
    expect([
      ...new Set(scene.frames.map((f) => f.stats!['time to live'])),
    ]).toEqual(['–', '64', '63']));
});

describe('split scene', () => {
  it('has no problems', () => expect(sceneProblems(splitScene)).toEqual([]));
  it('sends the whole reply in both parts', () => {
    for (const [i, run] of [
      [3, plain],
      [6, tunnel],
    ] as const) {
      const stats = splitScene.frames[i]!.stats!;
      expect(stats.delivered).toBe(REPLY);
      expect(stats.headers).toBe(run.linkBytes - REPLY);
    }
  });
});

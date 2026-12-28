import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { members, scene as groupScene } from './groupScene';
import { client, moved, other, scene, server } from './scene';

const violet = (i: number) =>
  scene.frames[i]!.blocks.filter((b) => b.tone === 'violet').map(
    (b) => `${b.deck} ${b.label}`,
  );

describe('ARP scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('shows the entries the model holds', () => {
    expect(server[0]!.learned).toBe('added');
    expect(other.map((s) => s.learned)).toEqual(['ignored', 'ignored']);
    expect(violet(2)).toEqual(['server :01']);
    expect(violet(5)).toEqual(['client :02', 'server :01']);
    expect(client[5]!.cache[0]!.mac).toBe(moved);
    expect(violet(8)).toEqual(['client :22']);
    expect(violet(10)).toEqual([]);
  });
  it('asks once for two packets and sends both', () => {
    expect(client.slice(0, 2).map((s) => s.frames.length)).toEqual([1, 0]);
    expect(client[2]!.frames.map((f) => f.kind)).toEqual(['data', 'data']);
    expect(client[4]!.learned).toBe('ignored');
    expect(client.at(-1)!.frames.map((f) => f.kind)).toEqual(['request']);
  });
});

describe('group scene', () => {
  it('has no problems', () => expect(sceneProblems(groupScene)).toEqual([]));
  it('reaches only the target', () => expect(members).toEqual([2]));
});

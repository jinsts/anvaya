import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { scene as idleScene } from './idleScene';
import { flow, often, scene as keepaliveScene } from './keepaliveScene';
import { packets, section } from './recording';
import { scene, steps } from './scene';

const text = readFileSync(
  'labs/computer-networking/connection-tracking/nat.txt',
  'utf8',
);

describe('six packets scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('forwards and drops what the model does', () => {
    expect(steps.map((s) => s.verdict.forwarded)).toEqual([
      true,
      true,
      true,
      false,
      false,
      true,
    ]);
    const labels = scene.frames.map(
      (f) => f.blocks.find((b) => b.id.startsWith('packet'))!.label,
    );
    expect(labels.slice(0, 6)).toEqual([
      '10.0.0.1:40000',
      '203.0.113.1:40000',
      '203.0.113.1:40000',
      '10.0.0.1:40000',
      '10.0.0.2:40000',
      '203.0.113.1:40001',
    ]);
  });
});

describe('idle scene', () => {
  it('has no problems', () => expect(sceneProblems(idleScene)).toEqual([]));
  it('tells what was recorded', () => {
    const lines = section(text, 'idle connection');
    // Remembered after the messages, gone in the silence, no error after it.
    expect(lines).toContain('entries after 1 s: 1');
    expect(lines).toContain('entries after 2.7 s: 0');
    expect(lines.at(-1)).toContain('no error, still connected');
    expect(lines.filter((l) => l.startsWith('client received'))).toEqual([
      'client received: subscribed',
    ]);
    const data = packets(text, 'idle connection outside').filter(
      (p) => p.length > 0,
    );
    // subscribe, subscribed, then the update twice.
    expect(data.map((p) => p.length)).toEqual([9, 10, 6, 6]);
    expect(data[3]!.seq).toBe(data[2]!.seq);
  });
});

describe('keepalive scene', () => {
  it('has no problems', () =>
    expect(sceneProblems(keepaliveScene)).toEqual([]));
  it('says what the model does', () => {
    expect(often).toHaveLength(100);
    expect(flow(often).update(10_000)).toBe(true);
    expect(flow([]).left(119)).toBe(1);
    expect(flow([]).left(120)).toBe(0);
    expect(flow([]).update(500)).toBe(false);
  });
});

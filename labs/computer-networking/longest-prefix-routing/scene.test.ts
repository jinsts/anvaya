import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { back, scene as hopScene, there } from './hopScene';
import {
  LOST,
  NEIGHBOUR,
  cheaper,
  fixed,
  scene as metricScene,
} from './metricScene';
import { DESTINATIONS, choose } from './model';
import { loop, probes, scene as probeScene } from './probeScene';
import { recordedChoices, recordedProbes } from './recording';
import { EXITS, exitOf } from './routeView';
import { after, before, scene } from './scene';

const text = readFileSync(
  'labs/computer-networking/longest-prefix-routing/routes.txt',
  'utf8',
);

describe('route scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('sends each packet where the kernel did', () => {
    const chosen = new Map(
      recordedChoices(text).map((c) => [
        c.to,
        c.via ? `.${c.via.split('.').at(-1)}` : 'link',
      ]),
    );
    const withVpn = scene.frames.filter(
      (f) => f.chapter > 0 && f.stats!.longest !== '?',
    );
    expect(new Set(withVpn.map((f) => f.stats!.to))).toEqual(
      new Set(DESTINATIONS),
    );
    for (const f of withVpn) {
      const { col } = f.blocks.find((b) => b.id === 'packet')!;
      expect(EXITS[col]).toBe(chosen.get(String(f.stats!.to)));
    }
    expect(exitOf(choose(before, '10.20.5.9'))).toBe('.254');
    // "As it did before", and the numbers of matches in the text.
    expect(exitOf(choose(before, '10.20.70.1'))).toBe('.252');
    expect(scene.frames[4]!.stats!.matching).toBe(3);
    expect(scene.frames[6]!.stats!.matching).toBe(4);
    expect(after).toHaveLength(5);
  });
});

describe('metric scene', () => {
  it('has no problems', () => expect(sceneProblems(metricScene)).toEqual([]));
  it('says what the model chooses', () => {
    expect(exitOf(choose(cheaper, LOST))).toBe('.253');
    expect(exitOf(choose(fixed, LOST))).toBe('.254');
    expect(exitOf(choose(fixed, NEIGHBOUR))).toBe('.253');
  });
});

describe('hop scene', () => {
  it('has no problems', () => expect(sceneProblems(hopScene)).toEqual([]));
  it('delivers both ways', () => {
    expect(there.hops.map((h) => [h.machine, h.ttl])).toEqual([
      ['client', 64],
      ['router 1', 64],
      ['router 2', 63],
      ['server', 62],
    ]);
    expect(back.outcome).toBe('delivered');
    expect(back.hops.map((h) => h.machine)).toEqual([
      'server',
      'router 2',
      'router 1',
      'client',
    ]);
  });
});

describe('probe scene', () => {
  it('has no problems', () => expect(sceneProblems(probeScene)).toEqual([]));
  it('gets the recorded reports', () => {
    const recorded = recordedProbes(text);
    expect([...probes, loop].map((j) => j.from)).toEqual(
      recorded.map((p) => p.reportFrom),
    );
    expect([...probes, loop].map((j) => j.outcome === 'TTL expired')).toEqual(
      recorded.map((p) => p.expired),
    );
    expect(loop.hops.at(-1)).toMatchObject({ machine: 'router 2', ttl: 1 });
    expect(loop.hops).toHaveLength(65);
    expect(probes[1]!.hops[2]!.ttl).toBe(1);
    expect(probes[2]!.hops[3]!.ttl).toBe(1);
  });
});

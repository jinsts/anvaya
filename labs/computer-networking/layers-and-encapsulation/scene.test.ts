import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { ETHERNET_MTU, LESSON_HEADERS, TUNNEL_HEADERS } from './model';
import router from './router.json';
import { REQUEST, scene } from './scene';
import { WRITE, after, before, scene as tunnelScene } from './tunnelScene';

describe('request scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('wraps, forwards and unwraps the same request', () => {
    const bytes = scene.frames.map((f) => f.stats!.bytes as number);
    const { link, network, transport } = LESSON_HEADERS;
    expect(Math.max(...bytes)).toBe(REQUEST + link + network + transport);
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

// What the first scene says a router does, in the recorded SYN.
describe('the SYN on both sides of the router', () => {
  const { before: near, after: far } = router;
  it('has new Ethernet addresses, for the next link', () => {
    expect(near.ethernet.destination).toBe('02:00:00:00:00:03');
    expect(far.ethernet.source).toBe('02:00:00:00:00:04');
    expect(far.ethernet.destination).toBe('02:00:00:00:00:02');
  });
  it('differs in nothing else but the time to live and the IP checksum', () => {
    const changed = near.bytes.flatMap((b, i) =>
      b === far.bytes[i] ? [] : [i],
    );
    expect(changed.every((i) => i < 12 || [22, 24, 25].includes(i))).toBe(true);
    expect(changed).toContain(22);
    expect([near.ipv4.ttl, far.ipv4.ttl]).toEqual([64, 63]);
    // The TCP header is the same byte for byte.
    expect(far.bytes.slice(34)).toEqual(near.bytes.slice(34));
  });
  it('has the don’t-fragment bit set', () =>
    expect(near.bytes[20]! & 0x40).toBe(0x40));
});

describe('tunnel scene', () => {
  it('has no problems', () => expect(sceneProblems(tunnelScene)).toEqual([]));
  it('is refused at full size and fits exactly once cut again', () => {
    expect(before.segments[0]!.packet).toBe(ETHERNET_MTU);
    expect(after.segments[0]!.packet + TUNNEL_HEADERS).toBe(ETHERNET_MTU);
    expect(after.segments.reduce((sum, s) => sum + s.payload, 0)).toBe(WRITE);
  });
});

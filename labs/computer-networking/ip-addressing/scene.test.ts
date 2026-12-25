import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { A, B, decide, scene as mismatch } from './mismatchScene';
import { DESTINATIONS, formatAddress, nextStep, parseAddress } from './model';
import { host, masked, network, part, scene } from './scene';
import { NEEDED, at, best, scene as sizes } from './sizeScene';

const row = (frame: (typeof scene.frames)[number], deck: string) =>
  parseInt(
    frame.blocks
      .filter((b) => b.deck === deck)
      .map((b) => b.label)
      .join(''),
    2,
  );

describe('mask scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));
  it('shows the bits the model computes', () => {
    for (const frame of scene.frames.filter((f) => f.stats!.sent)) {
      const to = parseAddress(String(frame.stats!.address));
      const index = frame.decks[0]!.label!.startsWith('Second') ? 1 : 2;
      expect(row(frame, 'address')).toBe(part(to, index));
      expect(row(frame, 'network')).toBe(
        part(masked(formatAddress(to)), index),
      );
      expect(frame.stats!.sent).toBe(
        nextStep(host, to) === 'link' ? 'directly' : 'to router',
      );
    }
    expect(formatAddress(network)).toBe('10.20.0.0');
  });
  it('covers three of the prediction’s four destinations', () => {
    const shown = new Set(scene.frames.map((f) => f.stats!.address));
    expect(DESTINATIONS.filter((d) => !shown.has(d))).toEqual(['10.20.0.1']);
    // "Four bits of 63 differ from those of 40."
    expect((63 ^ 40).toString(2).replaceAll('0', '')).toHaveLength(4);
  });
});

describe('size scene', () => {
  it('has no problems', () => expect(sceneProblems(sizes)).toEqual([]));
  it('stops at the longest prefix with room', () => {
    expect([24, 25, 26, 27].map((p) => Number(at(p)[0]!.hosts))).toEqual([
      254, 126, 62, 30,
    ]);
    expect(best).toBe(26);
    expect(at(best)[2]!.hosts).toBeGreaterThan(BigInt(NEEDED));
    expect(sizes.frames.at(-1)!.text).toBe(
      'The third is 10.20.64.128/26. Its hosts run from .129 to .190, and 10.20.64.191 is its broadcast address.',
    );
  });
});

describe('mismatch scene', () => {
  it('has no problems', () => expect(sceneProblems(mismatch)).toEqual([]));
  it('tells what the model decides', () => {
    expect(decide(B, 18, A)).toBe('router');
    expect(decide(A, 16, B)).toBe('link');
    expect(decide(A, 18, B)).toBe('router');
  });
});

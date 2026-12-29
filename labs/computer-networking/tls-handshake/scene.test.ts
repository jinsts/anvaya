import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { FULL } from './example';
import { parse, solve } from './model';
import { VISIT, scene } from './scene';

describe('the handshake scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('shows a handshake the model accepts, one message a step', () => {
    expect(solve(VISIT)).toEqual({ proof: 'certificate', roundTrips: 1 });
    expect(VISIT.slice(0, -1)).toEqual(FULL);
    const shown = scene.frames.map(
      (f) => f.blocks.find((b) => b.deck === 'wire')!.label,
    );
    expect(shown).toEqual([...FULL.map((m) => parse(m).type), 'request']);
  });

  it('is readable only up to the ServerHello', () =>
    expect(scene.frames.map((f) => f.stats!['a listener sees'])).toEqual(
      VISIT.map((_, i) => (i < 2 ? 'all' : 'its length')),
    ));

  it('names messages that the recording shows', () => {
    const recorded = readFileSync(
      'labs/computer-networking/tls-handshake/handshakes.txt',
      'utf8',
    );
    for (const message of FULL) expect(recorded).toContain(parse(message).type);
  });
});

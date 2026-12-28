import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { LIFE, OPEN, run } from './model';
import { observed, packets } from './recording';
import { scene, steps } from './scene';

const recorded = readFileSync(
  'labs/computer-networking/tcp-connections/lifecycle.txt',
  'utf8',
);
const label = (frame: (typeof scene.frames)[number], id: string) =>
  frame.blocks.find((b) => b.id === `${id} state`)!.label;

describe('the closing scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('shows the model’s states, one event per step', () => {
    expect(
      scene.frames.map((f) => [label(f, 'client'), label(f, 'server')]),
    ).toEqual(steps.slice(OPEN.length - 1).map((s) => s.states));
  });

  it('closes with the recorded states and segments', () => {
    const seen = observed(recorded, 'states');
    const shown = scene.frames.map(
      (f) => `${label(f, 'client')} ${label(f, 'server')}`,
    );
    for (const { client, server } of seen.slice(1))
      expect(shown).toContain(`${client} ${server}`);
    // The last four recorded packets are the first four the scene sends.
    const sent = scene.frames.flatMap((f) =>
      f.blocks.filter((b) => b.deck === 'wire' && b.state === 'active'),
    );
    expect(sent.slice(0, 4).map((b) => b.label)).toEqual(
      packets(recorded, 'packets')
        .slice(-4)
        .map((p) => p.kind),
    );
  });

  it('repeats the FIN after the loss, and answers it from TIME-WAIT', () => {
    const lost = scene.frames.find((f) =>
      f.blocks.some((b) => b.deck === 'wire' && b.state === 'muted'),
    )!;
    const after = scene.frames.slice(scene.frames.indexOf(lost) + 1);
    expect(
      after.map((f) => f.blocks.find((b) => b.deck === 'wire')?.label),
    ).toEqual(['FIN', 'ACK', undefined, undefined]);
    // What the question says about a client that has forgotten.
    const gone = run([
      ...LIFE.slice(0, -1),
      ['server', 'lose'],
      ['client', 'expire'],
      ['server', 'resend'],
      ['client', 'receive'],
    ]);
    expect(gone.at(-1)!.sent!.kind).toBe('RST');
  });
});

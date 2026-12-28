import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { solve } from './model';
import { calls } from './recording';
import { AT_ONCE, IN_STAGES, scene, unread } from './scene';

const recorded = readFileSync(
  'labs/computer-networking/socket-timeouts/calls.txt',
  'utf8',
);

describe('the closing scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('closes at once like the recorded server', () => {
    const { steps, results } = calls(recorded, 'unread data');
    expect(AT_ONCE).toEqual(steps);
    expect(solve(AT_ONCE).results.map(String)).toEqual(results.map(String));
  });

  it('closes in stages without a reset or a lost byte', () => {
    const { results, packets } = solve(IN_STAGES);
    expect(results).toEqual([
      100,
      9,
      'ok',
      100,
      200,
      9,
      'end',
      'ok',
      'end',
      'ok',
    ]);
    expect(packets.join()).not.toContain('RST');
    expect(packets.filter((p) => p.endsWith('FIN'))).toEqual([
      'server FIN',
      'client FIN',
    ]);
  });

  it('shows as unread what the next read returns', () => {
    for (const script of [AT_ONCE, IN_STAGES])
      script.forEach((call, i) => {
        if (!call.endsWith('read')) return;
        const name = call.split(' ')[0] as 'client' | 'server';
        const held = unread(script.slice(0, i))[name].map(Number);
        const got = solve(script).results[i];
        expect(held.reduce((a, b) => a + b, 0)).toBe(
          typeof got === 'number' ? got : 0,
        );
      });
  });
});

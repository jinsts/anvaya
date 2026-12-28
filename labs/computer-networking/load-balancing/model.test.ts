import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  LEAST,
  MIXED,
  THREE,
  TURNS,
  balancingExample,
  longestWait,
} from './example';
import { serve, solve } from './model';
import { answers } from './recording';

const recorded = readFileSync(
  'labs/computer-networking/load-balancing/balancer.txt',
  'utf8',
);
const backends = (name: string) =>
  answers(recorded, name)
    .map((a) => a.backend)
    .join('');
const quick = (connection: (i: number) => string, from = 0, n = 6) =>
  Array.from({ length: n }, (_, i) => ({
    at: 1000 * (i + from),
    connection: connection(i + from),
    takes: 1,
  }));

describe('the recorded balancer', () => {
  it('chooses like the model on layer 4', () => {
    const events = [...quick(() => 'one'), ...quick((i) => `other ${i}`, 6, 3)];
    expect(
      backends('layer 4: one connection, six requests') +
        backends('layer 4: three more connections'),
    ).toBe(
      solve({ layer: 4, how: 'round robin', backends: THREE }, events).join(''),
    );
  });

  it('chooses like the model on layer 7', () =>
    expect(backends('layer 7: one connection, six requests')).toBe(
      solve(
        { layer: 7, how: 'round robin', backends: THREE },
        quick(() => 'one'),
      ).join(''),
    ));

  it('chooses like the model while a report runs', () => {
    const events = [
      { at: 0, connection: 'report', takes: 600 },
      ...Array.from({ length: 6 }, (_, i) => ({
        at: 200 + 10 * i,
        connection: 'quick',
        takes: 1,
      })),
    ];
    for (const [name, how] of [
      ['in turns', 'round robin'],
      ['least busy', 'least busy'],
    ] as const) {
      const list = backends(`${name}, while a report runs`);
      const chosen = solve({ layer: 7, how, backends: THREE }, events).join('');
      // The report comes first in the model and is printed last.
      expect(list.at(-1)! + list.slice(0, -1)).toBe(chosen);
    }
    expect(backends('least busy, while a report runs')).toBe('bcbcbca');
  });

  it('hides the client’s address, unless layer 7 passes it on', () => {
    for (const a of answers(recorded, 'layer 4: one connection, six requests'))
      expect([a.from, a.forwarded]).toEqual(['127.0.0.1', undefined]);
    for (const a of answers(recorded, 'layer 7: one connection, six requests'))
      expect([a.from, a.forwarded]).toEqual(['127.0.0.1', 'for=127.0.0.9']);
  });
});

describe('the model', () => {
  it('prints the lesson’s example', () =>
    expect(balancingExample()).toBe(
      'layer 4: a 7, b 1, c 1\nlayer 7: a 3, b 3, c 3',
    ));

  it('makes quick requests wait behind the report only in turns', () => {
    expect(TURNS.map((b) => b.backend).join('')).toBe('abcabca');
    expect(LEAST.map((b) => b.backend).join('')).toBe('abcbcbc');
    expect(longestWait(TURNS)).toBe(5);
    expect(longestWait(LEAST)).toBe(0);
    expect(MIXED[0]!.takes).toBe(8);
  });

  it('serves one request at a time on each backend', () => {
    const bars = serve(
      ['a', 'a', 'b'],
      [
        { at: 0, takes: 5 },
        { at: 1, takes: 2 },
        { at: 1, takes: 2 },
      ],
    );
    expect(bars.map((b) => [b.starts, b.ends])).toEqual([
      [0, 5],
      [5, 7],
      [1, 3],
    ]);
  });
});

import { readFileSync } from 'node:fs';
import { describe as group, expect, it } from 'vitest';
import {
  EXAMPLE,
  TRANSFERS,
  deadlockExample,
  edges,
  findCycle,
  respectsOrder,
} from './waitfor';

const dump = readFileSync(
  'labs/operating-systems-runtime-internals/deadlock/transfer-output.txt',
  'utf8',
);

it('prints the lesson example', () => {
  expect(deadlockExample()).toBe(
    'transfers: transfer-A-to-B → transfer-B-to-A (B), transfer-B-to-A → transfer-A-to-B (A); cycle transfer-A-to-B → transfer-B-to-A\nworkers: W1 → W2 (db), W2 → W1 (cache), W3 → W1 (cache), W4 → W3 (log); cycle W1 → W2\norder A before B: transfer-B-to-A takes A after B',
  );
});

group('the model', () => {
  it('leaves threads that only wait on the cycle out of it', () => {
    expect(findCycle(EXAMPLE)).toEqual(['W1', 'W2']);
    expect(edges(EXAMPLE).map((e) => e.from)).toContain('W4');
  });
  it('finds no cycle once both transfers take A before B', () => {
    expect(
      findCycle({
        holds: { 'transfer-A-to-B': ['A'] },
        waits: { 'transfer-A-to-B': 'B', 'transfer-B-to-A': 'A' },
      }),
    ).toBeNull();
    expect(respectsOrder(['A', 'B'], { x: ['A', 'B'], y: ['A', 'B'] })).toEqual(
      [],
    );
  });
  it('refuses a lock outside the order', () => {
    expect(() => respectsOrder(['A'], { x: ['A', 'B'] })).toThrow(RangeError);
  });
  it('answers card 01’s prediction', () => {
    expect(
      findCycle({
        holds: { T1: ['orders'], T2: ['stock'], T3: ['audit'] },
        waits: { T1: 'stock', T2: 'audit', T3: 'orders', T4: 'stock' },
      }),
    ).toEqual(['T1', 'T2', 'T3']);
  });
});

group('the JVM recording', () => {
  // The lesson says the JVM's report names the same two threads, each
  // waiting for a lock the other holds, which is the model's cycle.
  it('reports the cycle the model finds', () => {
    expect(dump.startsWith('Found one Java-level deadlock:')).toBe(true);
    expect(dump).toContain('Found 1 deadlock.');
    const pairs = [
      ...dump.matchAll(
        /^"(.+)":\n {2}waiting to lock monitor .*\n {2}which is held by "(.+)"$/gm,
      ),
    ].map((m) => [m[1], m[2]]);
    const cycle = findCycle(TRANSFERS)!;
    expect(pairs).toEqual([
      [cycle[0], cycle[1]],
      [cycle[1], cycle[0]],
    ]);
  });
});

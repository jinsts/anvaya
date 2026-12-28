import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { crossing } from './crossing';
import { LONGER, SHORTER, after, lanes, poolExample } from './example';
import { solve } from './model';
import { lines } from './recording';

const recorded = readFileSync(
  'labs/computer-networking/connection-pools/pools.txt',
  'utf8',
);
const second = (name: string) =>
  lines(recorded, name).match(/second: (.*)/)![1];

describe('the recorded pool', () => {
  it('reuses, opens anew, and meets the reset only on the way', () => {
    expect(second('500 ms quiet')).toBe('used connection, answered');
    expect(second('1500 ms quiet')).toBe('new connection, answered');
    expect(second('1500 ms quiet, and the FIN is still on its way')).toBe(
      'used connection, ECONNRESET',
    );
    expect(second('1500 ms quiet, but the pool closes after 700 ms')).toBe(
      'new connection, answered',
    );
  });

  it('shows the reset as the answer to the second message', () =>
    expect(lines(recorded, 'the packets of that connection')).toBe(
      'client SYN\nserver SYN\nclient 7 bytes\nserver 7 bytes\nclient 7 bytes\nserver RST',
    ));

  it('agrees with the model', () => {
    // Without the held back FIN, the way is far shorter than any pause.
    const pool = { size: 1, keep: 5000, closesAfter: 1000, trip: 0.01 };
    const used = (p: typeof pool, quiet: number) =>
      solve(p, [
        { at: 0, takes: 0 },
        { at: quiet, takes: 0 },
      ])[1]!;
    expect(used(pool, 500)).toMatchObject({ used: true, result: 'answered' });
    expect(used(pool, 1500)).toMatchObject({ used: false });
    expect(used({ ...pool, keep: 700 }, 1500)).toMatchObject({ used: false });
  });
});

describe('the model', () => {
  it('prints the lesson’s example', () =>
    expect(poolExample()).toBe(
      [
        '4900 ms quiet: used connection, answered. With a shorter limit: new connection, answered',
        '4980 ms quiet: used connection, reset. With a shorter limit: new connection, answered',
        '5000 ms quiet: new connection, answered. With a shorter limit: new connection, answered',
      ].join('\n'),
    ));

  it('can fail for exactly one round trip', () => {
    const failing = Array.from({ length: 5200 }, (_, quiet) => quiet).filter(
      (quiet) => solve(LONGER, after(quiet))[1]!.result === 'reset',
    );
    expect([failing[0], failing.at(-1), failing.length]).toEqual([
      4920, 4999, 80,
    ]);
  });

  it('agrees with the crossing at every moment', () => {
    for (const pool of [LONGER, SHORTER])
      for (let quiet = 1; quiet < 5200; quiet++) {
        const names = crossing(pool, quiet).map((p) => p.name);
        const { used, result } = solve(pool, after(quiet))[1]!;
        expect([!names.includes('SYN'), names.includes('RST')]).toEqual([
          used,
          result === 'reset',
        ]);
      }
  });

  it('needs five connections for a request every 10 ms that takes 50', () => {
    const waits = (size: number) =>
      Math.max(...lanes(size).map((r) => r.sent - r.at));
    expect([waits(2), waits(4), waits(5)]).toEqual([90, 10, 0]);
  });
});

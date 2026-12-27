import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAUSE, pauseExample } from './example';
import { SYN_EVERY, dropped, room, solve } from './model';
import { LEFT, OPTIONS, listens, section, stopped } from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('backlog.txt'), 'utf8');
const binds = readFileSync(here('bind.txt'), 'utf8');

describe('the recorded queue', () => {
  it('has room for one more than the backlog, like the model', () => {
    const now = stopped(recorded);
    expect(now.backlog).toBe(2);
    expect(now.queued).toBe(room(now.backlog));
    expect(now.connected).toBe(now.queued);
    expect(now.connected + now.trying).toBe(5);
    expect(now.dropped).toBe(now.trying);
    const model = solve({
      backlog: now.backlog,
      patience: 500,
      arrivals: [0, 20, 40, 60, 80],
      accepts: [],
    });
    expect(model.filter((o) => o.connected !== null).length).toBe(
      now.connected,
    );
  });

  it('completes connections that the program has not seen', () => {
    const lines = section(recorded, 'stopped');
    for (const n of [1, 2, 3])
      expect(lines).toContain(`client ${n}: connected after 0 s`);
    expect(lines.join()).not.toContain('answered');
  });

  it('lets the others in a second later, and answers all', () => {
    const lines = section(recorded, 'running again');
    for (const n of [4, 5])
      expect(lines).toContain(`client ${n}: connected after 1 s`);
    expect(lines.filter((l) => l.endsWith('answered')).length).toBe(5);
  });

  it('resets queued connections when the program is killed', () => {
    expect(section(recorded, 'a stopped server that is killed')).toEqual(
      [1, 2, 3].map((n) => `client ${n}: ECONNRESET`),
    );
  });

  it('repeats a dropped SYN every second at first', () => {
    const name = 'the SYNs of a client that finds the queue full';
    expect(section(recorded, name)).toEqual(
      [0, 1, 2, 3].map((n) => `SYN after ${(n * SYN_EVERY) / 1000} s`),
    );
  });
});

describe('the recorded binds', () => {
  it('needs the option on both sockets, and never beside a listener', () => {
    const table = LEFT.map((left) =>
      OPTIONS.map((option) => listens(binds, left, option)),
    );
    expect(table).toEqual([
      [false, false, true, true],
      [false, false, true, true],
      [false, false, false, true],
    ]);
  });

  it('spreads connections over two listeners with SO_REUSEPORT', () => {
    expect(binds).toContain('64 connections: each listener got some');
  });
});

describe('the model', () => {
  it('prints the lesson’s output', () => {
    expect(pauseExample()).toBe(
      [
        'client 1: connect took 0 ms, accepted at 1500',
        'client 2: connect took 0 ms, accepted at 1600',
        'client 3: connect took 0 ms, accepted at 1700',
        'client 4: connect took 2000 ms, accepted at 2300',
        'client 5: connect took 2000 ms, accepted at 2400',
      ].join('\n'),
    );
  });

  it('gives the answer of practice card 01', () => {
    const outcomes = solve({
      backlog: 1,
      patience: 5000,
      arrivals: [0, 10, 20, 1015],
      accepts: [1010, 1030],
    });
    expect(outcomes[2]!.connected).toBe(2020);
    expect(outcomes[3]!.connected).toBe(1015);
  });

  it('needs a backlog of 149 for practice card 02', () => {
    const arrivals = Array.from({ length: 300 }, (_, i) => i * 10);
    const late = (backlog: number, every: number) =>
      solve({
        backlog,
        patience: 9000,
        arrivals,
        accepts: Array.from({ length: 600 }, (_, i) => 1500 + i * every),
      }).filter((o, i) => o.connected !== arrivals[i]).length;
    expect(late(148, 5)).toBe(1);
    expect(late(149, 5)).toBe(0);
    // Slower than the clients: the queue goes on growing after the pause.
    expect(late(149, 12)).toBeGreaterThan(late(170, 12));
    expect(late(170, 12)).toBeGreaterThan(0);
  });

  it('drops every SYN before the one that connects', () => {
    expect(PAUSE.arrivals.map((_, i) => dropped(PAUSE, i))).toEqual([
      [],
      [],
      [],
      [300, 1300],
      [400, 1400],
    ]);
  });
});

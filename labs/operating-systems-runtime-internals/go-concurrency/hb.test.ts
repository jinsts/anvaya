import { expect, it } from 'vitest';
import { races, racesExample, syncs, type Op } from './hb';
import recording from './race.json';

it('prints the lesson’s expected output', () =>
  expect(racesExample()).toBe(
    'f sends, main receives, capacity 10: no race\nmain sends, f receives, unbuffered: no race\nmain sends, f receives, capacity 1: race 1-4',
  ));

const lock = (g: number): Op => ({ g, op: 'lock', m: 'mu' });
const unlock = (g: number): Op => ({ g, op: 'unlock', m: 'mu' });
const read = (g: number): Op => ({ g, op: 'read', x: 'count' });
const write = (g: number): Op => ({ g, op: 'write', x: 'count' });

it('card 01: two locked increments and an unlocked read in main', () =>
  expect(
    races([
      { g: 0, op: 'go', child: 1 },
      { g: 0, op: 'go', child: 2 },
      lock(1),
      read(1),
      write(1),
      unlock(1),
      lock(2),
      read(2),
      write(2),
      unlock(2),
      read(0),
    ]),
  ).toEqual([
    [4, 10],
    [8, 10],
  ]));

it('the unbuffered example synchronizes in both directions', () =>
  expect(
    syncs(
      [
        { g: 0, op: 'go', child: 1 },
        { g: 0, op: 'send', ch: 'c' },
        { g: 1, op: 'recv', ch: 'c' },
      ],
      { c: 0 },
    ).syncs.map((s) => `${s.from}->${s.to}`),
  ).toEqual(['0->2', '1->2', '2->1']));

it('the recording: the race detector reported the unsynchronized counter only, and exited with 66', () => {
  expect(recording.status).toBe(66);
  expect(recording.found).toBeGreaterThanOrEqual(1);
  for (const race of recording.races) {
    expect(race.accesses).toHaveLength(2);
    for (const a of race.accesses) {
      expect(a.function).toContain('main.unsynchronized');
      expect(a.at).toBe('race.go:21');
    }
    expect(race.accesses.some((a) => a.kind.endsWith('rite'))).toBe(true);
    expect(race.accesses[0]!.goroutine).not.toBe(race.accesses[1]!.goroutine);
  }
  expect(recording.counts).toEqual({
    unsynchronized: 2000,
    mutex: 2000,
    channel: 2000,
  });
  expect(recording.environment).toContain('not the owner');
});

it('the model agrees: the unsynchronized counter races; under the mutex it does not', () => {
  const start: Op[] = [
    { g: 0, op: 'go', child: 1 },
    { g: 0, op: 'go', child: 2 },
  ];
  const plain = [...start, read(1), write(1), read(2), write(2)];
  expect(races(plain).length).toBeGreaterThan(0);
  const locked = [
    ...start,
    lock(1),
    read(1),
    write(1),
    unlock(1),
    lock(2),
    read(2),
    write(2),
    unlock(2),
  ];
  expect(races(locked)).toEqual([]);
});

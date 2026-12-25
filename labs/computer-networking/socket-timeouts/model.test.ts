import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { section } from '../socket-backlog/recording';
import { wait } from './deadline';
import { DRIP, LATE, LIMIT, STALL, lateExample } from './example';
import { solve } from './model';
import { SCRIPTS, calls, said, uploads } from './recording';

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), 'utf8');
const called = read('./calls.txt');
const closing = read('./closing.txt');

describe('closing', () => {
  it('prints the example of the lesson', () =>
    expect(lateExample()).toBe(
      'server close: ok\nclient write 100: 100\nclient write 100: EPIPE\nclient read: end\npackets: server FIN, client 100 bytes, server RST',
    ));

  it.each(SCRIPTS)('returns what Linux returned: %s', (name) => {
    const { steps, results } = calls(called, name);
    expect(solve(steps).results).toEqual(results);
  });

  it.each(SCRIPTS)('sends the packets that were captured: %s', (name) =>
    expect(solve(calls(called, name).steps).packets).toEqual(
      section(closing, name),
    ),
  );

  it('uses the recorded script in the example', () =>
    expect(calls(called, 'write after close').steps).toEqual(LATE));

  it('hands over what arrived before a reset, and then the error', () => {
    const steps = [
      'client write 1',
      'server write 9',
      'server close',
      'client read',
      'client read',
      'client read',
    ];
    expect(solve(steps).results.slice(3)).toEqual([9, 'ECONNRESET', 'end']);
  });

  it('sends one FIN for shutdown and close together', () =>
    expect(solve(['client shutdown', 'client close']).packets).toEqual([
      'client FIN',
    ]));
});

describe('an answer before the request was read', () => {
  const [small, large, drained] = uploads(called);

  it('fails only for the large request, and only if the server closes', () => {
    expect(small!.bytes).toBeLessThan(large!.bytes);
    expect(small!.outcome).toMatch(/^write succeeds/);
    expect(large!.outcome).toMatch(/^write fails with ECONNRESET/);
    expect(drained!).toMatchObject({ bytes: large!.bytes, server: 'drains' });
    expect(drained!.outcome).toMatch(/^write succeeds/);
  });

  it('gives EPIPE if the rest arrives only after the close', () => {
    const early = ['client write 1', 'server read', 'server write 9'];
    const more = ['client write 1', 'client write 1'];
    const before = solve([...early, more[0]!, 'server close', more[1]!]);
    const after = solve([...early, 'server close', ...more]);
    expect(before.results.at(-1)).toBe('ECONNRESET');
    expect(after.results.at(-1)).toBe('EPIPE');
    expect(after.packets.slice(-3)).toEqual([
      'server FIN',
      'client 1 bytes',
      'server RST',
    ]);
  });

  it('leaves the answer readable on Linux after the failed write', () =>
    expect(large!.outcome).toMatch(/then read returns the 9 bytes/));
});

describe('waiting', () => {
  it('has no timer in the kernel while an answer is missing', () => {
    expect(said(closing, 'program stopped')).toBe('ESTAB, Send-Q 0, no timer');
    expect(said(closing, 'cable pulled')).toBe('ESTAB, Send-Q 0, no timer');
  });

  it('agrees with the clients that were recorded', () => {
    const none = Infinity;
    const words = {
      complete: 'answer complete',
      deadline: 'gave up, deadline',
    };
    expect(wait(DRIP, { idle: LIMIT, deadline: none }).why).toBe('complete');
    expect(said(closing, `idle timeout ${LIMIT} ms`)).toContain(words.complete);
    expect(wait(DRIP, { idle: none, deadline: LIMIT }).why).toBe('deadline');
    expect(said(closing, `deadline ${LIMIT} ms`)).toBe(words.deadline);
  });

  it('ends a stall at the idle timeout, before the deadline', () => {
    expect(wait(STALL, { idle: 400, deadline: 1000 })).toEqual({
      received: 3,
      ended: 700,
      why: 'idle timeout',
    });
    expect(wait(STALL, { idle: LIMIT, deadline: Infinity })).toEqual({
      received: 3,
      ended: 1300,
      why: 'idle timeout',
    });
  });

  it('gives the answer of practice card 02', () => {
    const arrivals = [100, 200, 900, 1000, 1100];
    const ends = (idle: number, deadline: number) =>
      wait(arrivals, { idle, deadline });
    expect(ends(500, 1000)).toMatchObject({ received: 2, ended: 700 });
    expect(ends(800, 1000)).toMatchObject({ received: 4, ended: 1000 });
    expect(ends(700, 1100).why).toBe('complete');
    expect(ends(699, 1100).why).toBe('idle timeout');
    expect(ends(700, 1099).why).toBe('deadline');
  });

  it('counts a piece that arrives exactly at a limit', () =>
    expect(wait([10, 20], { idle: 10, deadline: 20 })).toEqual({
      received: 2,
      ended: 20,
      why: 'complete',
    }));
});

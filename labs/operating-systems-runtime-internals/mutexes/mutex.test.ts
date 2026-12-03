import { describe as group, expect, it } from 'vitest';
import { EXAMPLE, mutexExample, run, trace, type Event } from './mutex';
import contend from './contend.json';
import futex1 from './futex-1.json';
import futex4 from './futex-4.json';

const lock = (thread: string): Event => ({ thread, op: 'lock' });
const unlock = (thread: string): Event => ({ thread, op: 'unlock' });

it('prints the lesson example', () => {
  expect(mutexExample()).toBe(
    'A lock: fast lock; word 1\nA unlock: fast unlock; word 0\nA lock: fast lock; word 1\nB lock: slow lock: futex wait; word 2\nC lock: slow lock: futex wait; word 2\nA unlock: slow unlock: futex wake, then the woken thread takes it; word 2\nB unlock: slow unlock: futex wake, then the woken thread takes it; word 2\nC unlock: slow unlock: futex wake; word 0\n3 fast paths, 2 futex waits, 3 futex wakes',
  );
});

group('the model', () => {
  it('needs no system call while nobody competes', () => {
    const s = run([lock('A'), unlock('A'), lock('A'), unlock('A')]);
    expect([s.futexWaits, s.futexWakes, s.fastPaths]).toEqual([0, 0, 4]);
  });
  it('records each step’s path and state', () => {
    const t = trace(EXAMPLE);
    expect(t.map((x) => x.after.word)).toEqual([1, 0, 1, 2, 2, 2, 2, 0]);
    expect(t[5]!.after.holder).toBe('B');
  });
  it('answers card 01’s prediction', () => {
    const s = run([lock('X'), lock('Y'), unlock('X'), lock('X'), unlock('Y')]);
    expect(s).toEqual({
      word: 2,
      holder: 'X',
      waiting: [],
      futexWaits: 2,
      futexWakes: 2,
      fastPaths: 1,
    });
  });
  it('refuses an empty thread name', () => {
    expect(() => run([lock('')])).toThrow(RangeError);
  });
});

group('the contend.c recording', () => {
  // The lesson says: a pair took about 14 ns alone and two to four times as
  // long once two or more threads competed; one thread slept only to join,
  // competing threads slept in the kernel hundreds to thousands of times,
  // yet in under 1% of their pairs; involuntary switches appeared only with
  // more threads than CPUs.
  const by = (threads: number) =>
    contend.records.filter((r) => r.threads === threads);
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s.length % 2
      ? s[(s.length - 1) / 2]!
      : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
  };
  it('cost more per pair under contention', () => {
    const alone = median(by(1).map((r) => r.nsPerPair));
    expect(alone).toBeGreaterThan(10);
    expect(alone).toBeLessThan(20);
    for (const t of [2, 4, 8]) {
      const ratio = median(by(t).map((r) => r.nsPerPair)) / alone;
      expect(ratio).toBeGreaterThan(2);
      expect(ratio).toBeLessThan(4);
    }
  });
  it('slept only when threads competed, and rarely per pair', () => {
    for (const r of by(1)) expect(r.voluntary).toBeLessThanOrEqual(1);
    for (const t of [2, 4, 8])
      for (const r of by(t)) {
        expect(r.voluntary).toBeGreaterThan(100);
        expect(r.voluntary / r.lockPairs).toBeLessThan(0.01);
      }
  });
  it('was preempted only with more threads than CPUs', () => {
    expect(contend.cpus).toBe(4);
    for (const t of [1, 2, 4])
      for (const r of by(t)) expect(r.involuntary).toBeLessThan(20);
    for (const r of by(8)) expect(r.involuntary).toBeGreaterThan(1000);
  });
});

group('the strace recordings', () => {
  // One thread: futex only for starting and joining it. Four threads under
  // strace: dozens of calls, some failing because the word had changed.
  it('called futex for the lock only under contention', () => {
    expect(futex1.futex.calls).toBeLessThanOrEqual(2);
    expect(futex4.futex.calls).toBeGreaterThan(20);
    expect(futex4.futex.errors).toBeGreaterThan(0);
  });
});

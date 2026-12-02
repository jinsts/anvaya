import { describe as group, expect, it } from 'vitest';
import {
  RW_EXAMPLE,
  rwlock,
  semaphore,
  semaphoreExample,
  type RwEvent,
} from './semaphore';
import recording from './permits.json';

it('prints the lesson example', () => {
  expect(semaphoreExample()).toBe(
    'semaphore of 2: proceeded A, B, C; waiting none; value 1\nprefer readers: W still waiting after all 6 events; R3 reading\nprefer writers: W granted at event 6; R3 waiting',
  );
});

group('the semaphore', () => {
  it('lets a semaphore of 1 act as a lock', () => {
    const s = semaphore(
      [
        { thread: 'A', op: 'wait' },
        { thread: 'B', op: 'wait' },
      ],
      1,
    );
    expect(s.waiting).toEqual(['B']);
  });
  it('answers card 01’s prediction', () => {
    expect(
      semaphore(
        [
          { thread: 'A', op: 'wait' },
          { thread: 'B', op: 'wait' },
          { thread: 'C', op: 'wait' },
          { thread: 'D', op: 'wait' },
          { thread: 'B', op: 'post' },
          { thread: 'A', op: 'post' },
          { thread: 'C', op: 'post' },
        ],
        3,
      ),
    ).toEqual({ proceeded: ['A', 'B', 'C', 'D'], waiting: [], value: 2 });
  });
});

group('the reader-writer lock', () => {
  const r = (thread: string): RwEvent => ({ thread, op: 'read' });
  const w = (thread: string): RwEvent => ({ thread, op: 'write' });
  const rel = (thread: string): RwEvent => ({ thread, op: 'release' });
  it('lets readers share and a writer hold alone', () => {
    const steps = rwlock([r('A'), r('B'), w('W')], 'prefer readers');
    expect(steps.at(-1)!.readers).toEqual(['A', 'B']);
    expect(steps.at(-1)!.queued).toEqual(['W']);
  });
  it('starves the writer under reader preference while readers overlap', () => {
    const steps = rwlock(RW_EXAMPLE, 'prefer readers');
    expect(steps.some((s) => s.writer === 'W')).toBe(false);
  });
  it('grants waiting readers together after a writer releases', () => {
    const steps = rwlock([w('W'), r('A'), r('B'), rel('W')], 'prefer writers');
    expect(steps.at(-1)!.granted).toEqual(['A', 'B']);
  });
  it('refuses a release by a thread that holds nothing', () => {
    expect(() => rwlock([rel('A')], 'prefer readers')).toThrow(RangeError);
  });
});

group('the permits.c recording', () => {
  // The lesson says: never more than two threads inside the two-permit
  // section; under glibc's default the writer waited while from a few to
  // thousands of reads finished, and with writer preference only the two or
  // three reads already under way.
  it('kept the section to two threads', () => {
    for (const s of recording.semaphore) expect(s.maxInside).toBe(s.permits);
  });
  it('let readers pass a waiting writer only under reader preference', () => {
    const by = (kind: string) =>
      recording.rwlock.filter((r) => r.kind === kind);
    for (const r of by('prefer-writer'))
      expect(r.readsWhileWriterWaited).toBeLessThanOrEqual(3);
    const most = Math.max(
      ...by('prefer-reader').map((r) => r.readsWhileWriterWaited),
    );
    expect(most).toBeGreaterThan(1000);
    const total = (kind: string) =>
      by(kind).reduce((n, r) => n + r.readsWhileWriterWaited, 0);
    expect(total('prefer-reader')).toBeGreaterThan(
      100 * total('prefer-writer'),
    );
  });
  it('recorded where it ran', () => {
    expect(recording.environment).toContain('not the owner');
  });
});

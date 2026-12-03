import { expect, it } from 'vitest';
import { pinningExample, schedule } from './carriers';
import recording from './threads.json';

it('prints the lesson’s expected output', () =>
  expect(pinningExample()).toBe(
    'sleep inside synchronized: last finishes at 400 ms, 800 ms pinned\nsleep with a ReentrantLock: last finishes at 100 ms, 0 ms pinned',
  ));

it('card 01: three handlers on two carriers, one of them pinned', () =>
  expect(
    schedule(
      [
        [{ cpu: 5 }, { pinnedSleep: 50 }, { cpu: 5 }],
        [{ cpu: 5 }, { sleep: 50 }, { cpu: 5 }],
        [{ cpu: 5 }, { sleep: 50 }, { cpu: 5 }],
      ],
      2,
    ),
  ).toEqual({ finish: [60, 60, 65], pinnedMs: 50 }));

it('the recording: virtual threads finished the sleepers about as fast as one sleep; platform threads in ten waves', () => {
  const { platform100, virtual } = recording.sleepersMs;
  expect(virtual).toBeGreaterThanOrEqual(100);
  expect(virtual).toBeLessThan(200);
  expect(platform100).toBeGreaterThanOrEqual(1000);
  expect(platform100).toBeLessThan(1300);
  expect(recording.environment).toContain('not the owner');
});

it('the recording: pinning on two carriers took four rounds, as the model says; the lock took one', () => {
  const model = schedule(
    Array.from({ length: 8 }, () => [{ pinnedSleep: 100 }]),
    2,
  );
  const free = schedule(
    Array.from({ length: 8 }, () => [{ sleep: 100 }]),
    2,
  );
  const near = (a: number, b: number) => Math.abs(a - b) / b < 0.1;
  expect(
    near(recording.pinningMs.synchronized, Math.max(...model.finish)),
  ).toBe(true);
  expect(
    near(recording.pinningMs.reentrantLock, Math.max(...free.finish)),
  ).toBe(true);
});

it('the recording: the dump grouped 100 sleeping virtual threads under their executor and showed two carriers', () => {
  expect(recording.jcmdExit).toBe(0);
  const vt = recording.dump.find((c) =>
    c.container.includes('ThreadPerTaskExecutor'),
  )!;
  expect(vt.threads).toBe(100);
  expect(vt.topFrame).toContain('VirtualThread.parkNanos');
  const carriers = recording.dump.find((c) =>
    c.container.startsWith('ForkJoinPool-1'),
  )!;
  expect(carriers.threads).toBe(2);
});

import { expect, it } from 'vitest';
import { gmpExample, scheduleGs } from './gmp';
import recording from './sched.json';

it('prints the lesson’s expected output', () =>
  expect(gmpExample()).toBe(
    '4 Ps with stealing: finish 10; g1@P0 g2@P1 g6@P2 g3@P3 g8@P0 g5@P1 g7@P2 g4@P3\n4 Ps without stealing: finish 40; g1@P0 g2@P0 g3@P0 g4@P0 g5@P0 g6@P0 g7@P0 g8@P0',
  ));

it('card 01: one long and three short goroutines on two Ps', () => {
  const gs = [
    { name: 'a', p: 0, work: 4 },
    { name: 'b', p: 0, work: 2 },
    { name: 'c', p: 0, work: 2 },
    { name: 'd', p: 0, work: 2 },
  ];
  const run = scheduleGs(gs, 2);
  expect(run.finish).toBe(6);
  expect(run.runs.map((x) => `${x.g}@P${x.p}`)).toEqual([
    'a@P0',
    'b@P1',
    'c@P1',
    'd@P0',
  ]);
  expect(scheduleGs(gs, 2, false).finish).toBe(10);
});

it('the recording: eight units of work took about eight units on one P and spread over two and four', () => {
  const one = recording.oneWorkMs;
  const ms = (procs: number) =>
    recording.eightWorksMs.find((r) => r.procs === procs)!.ms;
  expect(ms(1) / (8 * one)).toBeGreaterThan(0.9);
  expect(ms(1) / (8 * one)).toBeLessThan(1.15);
  expect(ms(1) / ms(2)).toBeGreaterThan(1.7);
  expect(ms(1) / ms(2)).toBeLessThan(2.2);
  expect(ms(1) / ms(4)).toBeGreaterThan(3);
  expect(ms(1) / ms(4)).toBeLessThan(4.4);
  expect(recording.environment).toContain('not the owner');
});

it('the recording: with one P, the work ran while a goroutine sat in a system call, on another thread', () => {
  const { workDoneMs, callDoneMs, threads } = recording.handoff;
  expect(callDoneMs).toBeGreaterThanOrEqual(300);
  expect(workDoneMs).toBeLessThan(callDoneMs);
  expect(workDoneMs / (4 * recording.oneWorkMs)).toBeLessThan(1.25);
  expect(threads).toBeGreaterThanOrEqual(2);
});

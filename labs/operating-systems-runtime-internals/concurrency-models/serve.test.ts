import { expect, it } from 'vitest';
import { EIGHT, MODELS, serve, serveExample } from './serve';
import recording from './models.json';

it('prints the lesson’s expected output', () =>
  expect(serveExample()).toBe(
    'event loop: 55 60 65 70 75 80 85 90\nblocking loop: 55 110 165 220 275 330 385 440\n4 threads on 4 cores: 55 55 55 55 110 110 110 110\ngoroutines on 4 cores: 55 55 55 55 60 60 60 60',
  ));

it('card 01: six requests on two cores, a pool of two threads against a pool of six', () => {
  const six = Array.from({ length: 6 }, () => ({
    arrival: 0,
    cpu: 2,
    wait: 18,
  }));
  expect(serve(MODELS.threadPool(2, 2), six)).toEqual([20, 20, 40, 40, 60, 60]);
  expect(serve(MODELS.threadPool(6, 2), six)).toEqual([20, 20, 22, 22, 24, 24]);
});

it('the recording follows the model within 15% for every request', () => {
  const expected: Record<string, number[]> = {
    'loop-async': serve(MODELS.eventLoop, EIGHT),
    'loop-sync': serve(MODELS.blockingLoop, EIGHT),
    'pool-4': serve(MODELS.threadPool(4, 4), EIGHT),
  };
  expect(recording.models.map((m) => m.model)).toEqual(Object.keys(expected));
  for (const { model, finishes } of recording.models)
    finishes.forEach((t, i) => {
      const want = expected[model]![i]!;
      expect(t).toBeGreaterThanOrEqual(want * 0.95);
      expect(t).toBeLessThanOrEqual(want * 1.15);
    });
  expect(recording.environment).toContain('not the owner');
});

it('the blocking loop took about five times as long as the free loop for the last request', () => {
  const last = (name: string) =>
    recording.models.find((m) => m.model === name)!.finishes.at(-1)!;
  const ratio = last('loop-sync') / last('loop-async');
  expect(ratio).toBeGreaterThan(4);
  expect(ratio).toBeLessThan(6);
});

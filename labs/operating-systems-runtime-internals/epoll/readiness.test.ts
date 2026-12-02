import { readFileSync } from 'node:fs';
import { describe as group, expect, it } from 'vitest';
import { loop, readinessExample, recordedRun } from './readiness';

const recorded = readFileSync(
  'labs/operating-systems-runtime-internals/epoll/ready-output.txt',
  'utf8',
)
  .trimEnd()
  .split('\n');

it('prints the lesson example', () => {
  expect(readinessExample()).toBe(
    'level: t1 a:1000 b:500, t2 a:1000, t3 a:1000 b:500, t4 -; left a=0 b=0\nedge: t1 a:1000 b:500, t2 -, t3 b:500, t4 -; left a=2000 b=0',
  );
});

group('the model against ready.c', () => {
  // Each line ready.c printed equals the model's run of the same loop.
  const line = (name: string, r: ReturnType<typeof recordedRun>) =>
    `${name},${r.reports},${r.read},${r.left}`;
  it('reports and reads as epoll did', () => {
    expect(recorded.slice(1)).toEqual([
      line('level', recordedRun('level', 1024)),
      line('edge', recordedRun('edge', 1024)),
      line('edge-drain', recordedRun('edge', Infinity)),
    ]);
  });
  it('saw EAGAIN on an empty non-blocking pipe', () => {
    expect(recorded[0]).toBe('read on an empty non-blocking pipe: -1, EAGAIN');
  });
});

group('the model', () => {
  it('answers card 01’s prediction', () => {
    const o = loop([{ c: 1500 }, { c: 0 }, { c: 700 }, {}], 'edge', 1000);
    expect(o.ticks.map((t) => t.map((r) => r.read))).toEqual([
      [1000],
      [],
      [1000],
      [],
    ]);
    expect(o.left).toEqual({ c: 200 });
  });
  it('never reads more than is there', () => {
    const o = loop([{ x: 3 }], 'level', 1000);
    expect(o.ticks[0]).toEqual([{ fd: 'x', read: 3 }]);
  });
});

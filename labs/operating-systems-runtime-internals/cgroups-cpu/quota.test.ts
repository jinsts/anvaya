import { execFileSync } from 'node:child_process';
import { describe as group, expect, it } from 'vitest';
import { EXAMPLE, throttle, throttleExample } from './quota';
import recording from './throttle.json';

const dir = 'labs/operating-systems-runtime-internals/cgroups-cpu';

it('prints the lesson’s expected output', () =>
  expect(throttleExample()).toBe(
    'period 1: ran 50 ms, throttled 50 ms\nperiod 2: ran 50 ms, throttled 50 ms\nperiod 3: ran 50 ms, throttled 50 ms\nperiod 4: ran 50 ms, throttled 0 ms\nfinished at 350 ms',
  ));

it('half a CPU stretches 200 ms of work to 350 ms; four threads at one CPU finish at 125 ms', () => {
  expect(throttle(EXAMPLE).finish).toBe(350);
  expect(
    throttle({ quota: 100, period: 100, threads: 4, work: 200 }).finish,
  ).toBe(125);
  expect(
    throttle({ quota: null, period: 100, threads: 4, work: 200 }).finish,
  ).toBe(50);
});

it('card 01: two threads, 90 ms of work, 30 ms per 100 ms period', () =>
  expect(throttle({ quota: 30, period: 100, threads: 2, work: 90 })).toEqual({
    periods: [
      { ran: 15, throttled: 85 },
      { ran: 15, throttled: 85 },
      { ran: 15, throttled: 0 },
    ],
    finish: 215,
  }));

group('the recording supports what the lesson says', () => {
  const records = recording.records ?? [];
  const named = (name: string) => records.filter((r) => r.name === name);
  const median = (xs: number[]) =>
    [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
  const wall = (name: string) =>
    median(named(name).map((r) => r.wallUs)) / 1000;
  const model = (name: string) => {
    const k = named(name)[0]!;
    return throttle({
      quota: k.quotaMs,
      period: k.periodMs,
      threads: k.threads,
      work: k.workMs,
    });
  };

  it('ran as root in the cloud container and made its cgroup', () => {
    expect(recording.available).toBe(true);
    expect(recording.root).toBe(true);
    expect(recording.environment).toContain('not the owner');
  });

  it('every limited round was throttled in at least as many periods as the model, unlimited ones never', () => {
    for (const r of records) {
      if (r.quotaMs === null) expect(r.throttled).toBe(0);
      else {
        const k = model(r.name);
        const expected = k.periods.filter((p) => p.throttled > 0).length;
        expect(r.throttled).toBeGreaterThanOrEqual(expected);
      }
    }
  });

  it('the quota made each case slower than the same work with no limit, in every round', () => {
    for (const round of new Set(records.map((r) => r.round))) {
      const at = (name: string) =>
        records.find((r) => r.name === name && r.round === round)!.wallUs;
      expect(at('half-cpu-1')).toBeGreaterThan(at('unlimited-1'));
      expect(at('one-cpu-4')).toBeGreaterThan(at('unlimited-4'));
    }
  });

  it('median wall times are at or above the model’s finish and within a quarter of it', () => {
    for (const name of new Set(records.map((r) => r.name))) {
      const finish = model(name).finish;
      expect(wall(name)).toBeGreaterThanOrEqual(finish);
      expect(wall(name)).toBeLessThanOrEqual(finish * 1.25);
    }
  });
});

it('the owner-run Docker script refuses without docker', () => {
  let status = 0;
  let stderr = '';
  try {
    execFileSync('/bin/bash', [`${dir}/docker-cpus.sh`], {
      env: { PATH: '/nonexistent' },
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (error) {
    const e = error as { status: number; stderr: string };
    status = e.status;
    stderr = e.stderr;
  }
  expect(status).toBe(2);
  expect(stderr).toContain('docker is not installed');
});

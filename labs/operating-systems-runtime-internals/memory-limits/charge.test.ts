import { execFileSync } from 'node:child_process';
import { describe as group, expect, it } from 'vitest';
import { EXAMPLE, charge, chargeExample, type Step } from './charge';
import recording from './oom.json';

const dir = 'labs/operating-systems-runtime-internals/memory-limits';

it('prints the lesson’s expected output', () =>
  expect(chargeExample()).toBe(
    '+50 file: ok, anon 0 file 50\n+20 anon: ok, anon 20 file 50\n+20 anon: reclaimed, anon 40 file 40\n+30 anon: reclaimed, anon 70 file 10\n+20 anon: throttled, anon 90 file 0\n+20 anon: killed, anon 110 file 0\nstatus 137; high 3, max 2, oom_kill 1',
  ));

it('the example shows every outcome, and a kill only past max', () => {
  const r = charge(EXAMPLE.limits, EXAMPLE.steps);
  expect(r.steps.map((s) => s.event)).toEqual([
    'ok',
    'ok',
    'reclaimed',
    'reclaimed',
    'throttled',
    'killed',
  ]);
});

it('the recording’s two cases under the model: cache reclaimed, anonymous memory killed', () => {
  const cache = charge({ max: 64, high: null }, [{ kind: 'file', mib: 192 }]);
  expect(cache.status).toBe(0);
  const anon = charge(
    { max: 64, high: null },
    Array.from({ length: 24 }, (): Step => ({ kind: 'anon', mib: 8 })),
  );
  expect(anon.status).toBe(137);
  expect(anon.steps.length).toBe(9);
});

it('card 01: 128 MiB max, 100 MiB of cache, then anonymous 60, 60 and 20', () => {
  const r = charge({ max: 128, high: null }, [
    { kind: 'file', mib: 100 },
    { kind: 'anon', mib: 60 },
    { kind: 'anon', mib: 60 },
    { kind: 'anon', mib: 20 },
  ]);
  expect(r.steps).toEqual([
    { event: 'ok', anon: 0, file: 100 },
    { event: 'reclaimed', anon: 60, file: 68 },
    { event: 'reclaimed', anon: 120, file: 8 },
    { event: 'killed', anon: 140, file: 0 },
  ]);
  expect(r.status).toBe(137);
});

group('the recording supports what the lesson says', () => {
  it('ran as root in the cloud container and made its cgroups', () => {
    expect(recording.available).toBe(true);
    expect(recording.root).toBe(true);
    expect(recording.environment).toContain('not the owner');
  });
  it('the page-cache writer hit the limit many times, was never killed, and stayed at the limit', () => {
    const c = recording.cache!;
    expect(c['killed by signal']).toBe(0);
    expect(c['shell status']).toBe(0);
    expect(c['oom kills']).toBe(0);
    expect(c['times limit hit']).toBeGreaterThan(0);
    expect(c['peak usage mib']).toBeLessThanOrEqual(c['limit mib']!);
  });
  it('the anonymous-memory child was killed by SIGKILL (status 137) before touching more than the limit', () => {
    const a = recording.anon!;
    expect(a['killed by signal']).toBe(9);
    expect(a['shell status']).toBe(137);
    expect(a['oom kills']).toBe(1);
    expect(Math.max(...recording.touched!)).toBeLessThan(a['limit mib']!);
    expect(Math.max(...recording.touched!)).toBeGreaterThanOrEqual(
      a['limit mib']! - 8,
    );
  });
});

it('the owner-run Docker script refuses without docker', () => {
  let status = 0;
  let stderr = '';
  try {
    execFileSync('/bin/bash', [`${dir}/docker-oom.sh`], {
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

import { execFileSync } from 'node:child_process';
import { describe as group, expect, it } from 'vitest';
import { STOP, deliver, deliverExample } from './signals';
import recording from './stop.json';

const dir = 'labs/operating-systems-runtime-internals/signals';

it('prints the lesson’s expected output', () =>
  expect(deliverExample()).toBe(
    'PID 1 without a handler: SIGTERM dropped, SIGKILL killed; status 137\nPID 1 that handles SIGTERM: SIGTERM exited; status 0\nordinary process: SIGTERM killed; status 143',
  ));

it('a broken pipe kills with SIGPIPE (141) unless SIGPIPE is ignored', () => {
  expect(
    deliver({ init: false, dispositions: {} }, [
      { signal: 'SIGPIPE', from: 'inside' },
    ]).status,
  ).toBe(141);
  expect(
    deliver({ init: false, dispositions: { SIGPIPE: 'ignore' } }, [
      { signal: 'SIGPIPE', from: 'inside' },
    ]).status,
  ).toBeNull();
});

it('card 01: init handles SIGHUP and exits on SIGTERM', () =>
  expect(
    deliver(
      { init: true, dispositions: { SIGHUP: 'handle', SIGTERM: 'exit' } },
      [
        { signal: 'SIGHUP', from: 'inside' },
        { signal: 'SIGINT', from: 'ancestor' },
        { signal: 'SIGTERM', from: 'inside' },
        { signal: 'SIGKILL', from: 'ancestor' },
      ],
    ),
  ).toEqual({
    outcomes: [
      { signal: 'SIGHUP', outcome: 'handled' },
      { signal: 'SIGINT', outcome: 'dropped' },
      { signal: 'SIGTERM', outcome: 'exited' },
    ],
    status: 0,
  }));

group('the recording matches the model and what the lesson says', () => {
  const seen = (name: string, what: string) =>
    recording.seen.find((s) => s.name === name && s.what === what)?.value;

  it('every case ran, in the cloud container', () => {
    expect(recording.unavailable).toEqual([]);
    expect(recording.environment).toContain('not the owner');
  });

  it('an ordinary process died of SIGTERM, status 143, as the model says', () => {
    expect(seen('plain', 'ended by signal')).toBe('15');
    expect(Number(seen('plain', 'shell status'))).toBe(
      deliver({ init: false, dispositions: {} }, [STOP[0]!]).status,
    );
  });

  it('PID 1 without a handler survived SIGTERM and died of SIGKILL, 137, without cleaning up', () => {
    expect(seen('init-default', 'first process is pid 1')).toBe('yes');
    expect(seen('init-default', 'running 200 ms after SIGTERM')).toBe('yes');
    expect(seen('init-default', 'cleanup ran')).toBe('no');
    expect(seen('init-default', 'ended by signal')).toBe('9');
    expect(Number(seen('init-default', 'shell status'))).toBe(
      deliver({ init: true, dispositions: {} }, STOP).status,
    );
  });

  it('PID 1 with a handler cleaned up and exited 0 on SIGTERM', () => {
    expect(seen('init-handler', 'first process is pid 1')).toBe('yes');
    expect(seen('init-handler', 'running 200 ms after SIGTERM')).toBe('no');
    expect(seen('init-handler', 'cleanup ran')).toBe('yes');
    expect(Number(seen('init-handler', 'shell status'))).toBe(
      deliver({ init: true, dispositions: { SIGTERM: 'exit' } }, STOP).status,
    );
  });

  it('a write to a pipe with no reader killed with SIGPIPE, or failed with EPIPE when ignored', () => {
    expect(seen('pipe', 'ended by signal')).toBe('13');
    expect(seen('pipe', 'shell status')).toBe('141');
    expect(seen('pipe-ignored', 'write failed with')).toBe('EPIPE');
  });
});

it('the owner-run Docker script refuses without docker', () => {
  let status = 0;
  let stderr = '';
  try {
    execFileSync('/bin/bash', [`${dir}/docker-stop.sh`], {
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

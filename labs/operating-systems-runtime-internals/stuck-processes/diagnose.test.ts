import { expect, it } from 'vitest';
import { diagnose, diagnoseExample } from './diagnose';
import recording from './stuck.json';

it('prints the lesson’s expected output', () =>
  expect(diagnoseExample()).toBe(
    'worker-1 R running: cpu-spin\nworker-2 S futex: lock-wait\nlistener S epoll_wait: blocked-io\nflusher D fsync: blocked-io\nhelper Z none: zombie',
  ));

it('card 01: runnable without CPU, asleep in wait4, uninterruptible in openat', () =>
  expect(
    [
      { state: 'R', cpuTicks: 0, wchan: '0', syscall: 'running' },
      { state: 'S', cpuTicks: 0, wchan: 'do_wait', syscall: 'wait4' },
      {
        state: 'D',
        cpuTicks: 0,
        wchan: 'rpc_wait_bit_killable',
        syscall: 'openat',
      },
    ].map(diagnose),
  ).toEqual(['cpu-starved', 'waiting-for-child', 'blocked-io']));

it('the recording: each stuck process shows the state and call the lesson describes, and the model names it', () => {
  const byName = Object.fromEntries(recording.cases.map((c) => [c.name, c]));
  expect(byName.spin).toMatchObject({ state: 'R', syscall: 'running' });
  expect(byName.spin!.cpuTicks).toBeGreaterThan(0);
  expect(byName.pipe).toMatchObject({
    state: 'S',
    syscall: 'read',
    cpuTicks: 0,
  });
  expect(byName.lock).toMatchObject({
    state: 'S',
    syscall: 'futex',
    cpuTicks: 0,
  });
  expect(byName.vfork).toMatchObject({
    state: 'D',
    syscall: 'vfork',
    cpuTicks: 0,
  });
  expect(byName.zombie).toMatchObject({ state: 'Z', cpuTicks: 0 });
  expect(recording.cases.map((c) => diagnose(c))).toEqual([
    'cpu-spin',
    'blocked-io',
    'lock-wait',
    'waiting-for-child',
    'zombie',
  ]);
  expect(recording.environment).toContain('not the owner');
});

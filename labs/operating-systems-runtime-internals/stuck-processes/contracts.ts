import { expect, it } from 'vitest';
import type { Diagnosis, Evidence } from './diagnose';
// solve(evidence) diagnoses a task from its state letter, CPU ticks gained,
// wchan and blocked system call: Z zombie; T stopped; R cpu-spin if it
// gained CPU, else cpu-starved. In S or D: lock-wait for futex (the call, or
// a wchan containing "futex"); waiting-for-child for wait4, waitid or vfork;
// blocked-io for I/O calls (read, write, recv and send calls, accept,
// connect, poll, select, epoll_wait, io_uring_enter, fsync, fdatasync,
// openat and their variants); sleeping for nanosleep or clock_nanosleep;
// otherwise blocked-io in D and unknown in S. Throw a RangeError for an
// unknown state or CPU ticks that are negative or fractional.
const ev = (
  state: string,
  syscall = 'none',
  wchan = '0',
  cpuTicks = 0,
): Evidence => ({
  state,
  cpuTicks,
  wchan,
  syscall,
});

export function contracts(solve: (e: Evidence) => Diagnosis) {
  it('unseen case 1: running and gaining CPU is a spin', () =>
    expect(solve(ev('R', 'running', '0', 7))).toBe('cpu-spin'));
  it('unseen case 2: runnable but gaining no CPU is waiting for one', () =>
    expect(solve(ev('R', 'running'))).toBe('cpu-starved'));
  it('unseen case 3: asleep in recvfrom is waiting for the network', () =>
    expect(solve(ev('S', 'recvfrom', 'sk_wait_data'))).toBe('blocked-io'));
  it('unseen case 4: a futex wchan means a lock, whatever the call shows', () =>
    expect(solve(ev('S', 'none', 'futex_wait_queue'))).toBe('lock-wait'));
  it('unseen case 5: waitid is waiting for a child', () =>
    expect(solve(ev('S', 'waitid', 'do_wait'))).toBe('waiting-for-child'));
  it('unseen case 6: a timer sleep is sleeping, not stuck', () =>
    expect(solve(ev('S', 'clock_nanosleep', 'hrtimer_nanosleep'))).toBe(
      'sleeping',
    ));
  it('unseen case 7: uninterruptible with no known call is I/O; interruptible is unknown', () => {
    expect(solve(ev('D', 'none', 'io_schedule'))).toBe('blocked-io');
    expect(solve(ev('S', 'none', 'some_wait'))).toBe('unknown');
  });
  it('unseen case 8: zombies and stopped tasks, whatever else they show', () => {
    expect(solve(ev('Z', 'read', '0', 3))).toBe('zombie');
    expect(solve(ev('T', 'futex'))).toBe('stopped');
  });
  it('unseen case 9: refuses an unknown state or bad CPU ticks', () => {
    expect(() => solve(ev('X'))).toThrow(/state/);
    expect(() => solve(ev('R', 'running', '0', -1))).toThrow(RangeError);
    expect(() => solve(ev('R', 'running', '0', 1.5))).toThrow(/cpuTicks/);
  });
}

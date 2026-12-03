// What a stuck task is doing, from what /proc says about it.
//
// Assumptions, from proc_pid_stat(5), proc_pid_wchan(5) and
// proc_pid_syscall(5): the state letter is R (running or runnable), S
// (interruptible sleep), D (uninterruptible sleep, usually disk), Z (zombie)
// or T (stopped); wchan names where in the kernel it sleeps; the syscall
// file names the system call it is blocked in, or "running". A task in R
// that gains no CPU time is waiting for a CPU. Which call means what is this
// model's reading: futex for a lock, wait4, waitid and vfork for a child,
// I/O calls for I/O, sleeps for timers. Left out: threads (inspect each in
// /proc/<pid>/task), and what the descriptor or lock belongs to.

export interface Evidence {
  state: string;
  /** CPU clock ticks gained over the sample. */
  cpuTicks: number;
  wchan: string;
  /** Blocked system call's name, "running", or "none". */
  syscall: string;
}

export type Diagnosis =
  | 'cpu-spin'
  | 'cpu-starved'
  | 'lock-wait'
  | 'waiting-for-child'
  | 'blocked-io'
  | 'sleeping'
  | 'zombie'
  | 'stopped'
  | 'unknown';

const IO = new Set([
  'read',
  'write',
  'pread64',
  'pwrite64',
  'readv',
  'writev',
  'recvfrom',
  'recvmsg',
  'sendto',
  'sendmsg',
  'accept',
  'accept4',
  'connect',
  'poll',
  'ppoll',
  'select',
  'pselect6',
  'epoll_wait',
  'epoll_pwait',
  'io_uring_enter',
  'fsync',
  'fdatasync',
  'openat',
]);
const CHILD = new Set(['wait4', 'waitid', 'vfork']);
const SLEEP = new Set(['nanosleep', 'clock_nanosleep']);

export function diagnose(e: Evidence): Diagnosis {
  if (!['R', 'S', 'D', 'Z', 'T'].includes(e.state))
    throw new RangeError(`Unknown state ${e.state}`);
  if (!(Number.isInteger(e.cpuTicks) && e.cpuTicks >= 0))
    throw new RangeError('cpuTicks must be a whole number, not negative');
  if (e.state === 'Z') return 'zombie';
  if (e.state === 'T') return 'stopped';
  if (e.state === 'R') return e.cpuTicks > 0 ? 'cpu-spin' : 'cpu-starved';
  if (e.syscall === 'futex' || e.wchan.includes('futex')) return 'lock-wait';
  if (CHILD.has(e.syscall)) return 'waiting-for-child';
  if (IO.has(e.syscall)) return 'blocked-io';
  if (SLEEP.has(e.syscall)) return 'sleeping';
  return e.state === 'D' ? 'blocked-io' : 'unknown';
}

/** serve's threads at one moment (illustrative wchan names). */
export const EXAMPLE: { name: string; evidence: Evidence }[] = [
  {
    name: 'worker-1',
    evidence: { state: 'R', cpuTicks: 19, wchan: '0', syscall: 'running' },
  },
  {
    name: 'worker-2',
    evidence: {
      state: 'S',
      cpuTicks: 0,
      wchan: 'futex_do_wait',
      syscall: 'futex',
    },
  },
  {
    name: 'listener',
    evidence: {
      state: 'S',
      cpuTicks: 0,
      wchan: 'ep_poll',
      syscall: 'epoll_wait',
    },
  },
  {
    name: 'flusher',
    evidence: {
      state: 'D',
      cpuTicks: 0,
      wchan: 'folio_wait_bit',
      syscall: 'fsync',
    },
  },
  {
    name: 'helper',
    evidence: { state: 'Z', cpuTicks: 0, wchan: '0', syscall: 'none' },
  },
];

export function diagnoseExample(): string {
  return EXAMPLE.map(
    (t) =>
      `${t.name} ${t.evidence.state} ${t.evidence.syscall}: ${diagnose(t.evidence)}`,
  ).join('\n');
}

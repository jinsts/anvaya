// What a process does with each signal it is sent.
//
// Assumptions, from signal(7), sigaction(2) and pid_namespaces(7): each
// signal has a disposition: its default action (terminate, terminate with a
// core dump, or ignore), ignore, or a handler. SIGKILL cannot be caught or
// ignored. A PID namespace's first process ("init", a container's PID 1)
// receives only the signals it has a handler for, from inside its namespace
// or from an ancestor; SIGKILL from an ancestor is the exception and always
// kills it. A process killed by signal n is reported by a shell as 128 + n.
// A handler of kind "exit" cleans up and exits with code 0. Left out:
// SIGSTOP and SIGCONT, blocked and pending signals, threads, and what a
// handler interrupts.

export const SIGNALS = {
  SIGHUP: { number: 1, action: 'term' },
  SIGINT: { number: 2, action: 'term' },
  SIGQUIT: { number: 3, action: 'core' },
  SIGKILL: { number: 9, action: 'term' },
  SIGUSR1: { number: 10, action: 'term' },
  SIGPIPE: { number: 13, action: 'term' },
  SIGTERM: { number: 15, action: 'term' },
  SIGCHLD: { number: 17, action: 'ignore' },
} as const;

export type Signal = keyof typeof SIGNALS;
export type Disposition = 'default' | 'ignore' | 'handle' | 'exit';

export interface Process {
  /** The first process of its PID namespace. */
  init: boolean;
  dispositions: Partial<Record<Signal, Disposition>>;
}

export interface Delivery {
  signal: Signal;
  /** Sent from the process's own PID namespace or an ancestor's. */
  from: 'inside' | 'ancestor';
}

export type Outcome = 'dropped' | 'ignored' | 'handled' | 'exited' | 'killed';

export interface Result {
  /** One per signal sent until the process ended. */
  outcomes: { signal: Signal; outcome: Outcome }[];
  /** Shell status if it ended (exit code, or 128 + signal), else null. */
  status: number | null;
}

export function deliver(process: Process, sent: Delivery[]): Result {
  for (const [name, d] of Object.entries(process.dispositions)) {
    if (!(name in SIGNALS)) throw new RangeError(`Unknown signal ${name}`);
    if (!['default', 'ignore', 'handle', 'exit'].includes(d))
      throw new RangeError(`Unknown disposition ${String(d)}`);
    if (name === 'SIGKILL' && d !== 'default')
      throw new RangeError('SIGKILL cannot be caught or ignored');
  }
  const outcomes: Result['outcomes'] = [];
  for (const { signal, from } of sent) {
    if (!(signal in SIGNALS)) throw new RangeError(`Unknown signal ${signal}`);
    if (from !== 'inside' && from !== 'ancestor')
      throw new RangeError(`Unknown sender ${String(from)}`);
    const { number, action } = SIGNALS[signal];
    const d = process.dispositions[signal] ?? 'default';
    let outcome: Outcome;
    if (process.init && signal === 'SIGKILL')
      outcome = from === 'ancestor' ? 'killed' : 'dropped';
    else if (process.init && (d === 'default' || d === 'ignore'))
      outcome = 'dropped';
    else if (d === 'ignore') outcome = 'ignored';
    else if (d === 'handle') outcome = 'handled';
    else if (d === 'exit') outcome = 'exited';
    else outcome = action === 'ignore' ? 'ignored' : 'killed';
    outcomes.push({ signal, outcome });
    if (outcome === 'killed') return { outcomes, status: 128 + number };
    if (outcome === 'exited') return { outcomes, status: 0 };
  }
  return { outcomes, status: null };
}

/** docker stop's sequence, SIGTERM then SIGKILL, to two kinds of PID 1. */
export const STOP: Delivery[] = [
  { signal: 'SIGTERM', from: 'ancestor' },
  { signal: 'SIGKILL', from: 'ancestor' },
];

export function deliverExample(): string {
  const show = (label: string, p: Process) => {
    const r = deliver(p, STOP);
    return `${label}: ${r.outcomes.map((o) => `${o.signal} ${o.outcome}`).join(', ')}; status ${r.status}`;
  };
  return [
    show('PID 1 without a handler', { init: true, dispositions: {} }),
    show('PID 1 that handles SIGTERM', {
      init: true,
      dispositions: { SIGTERM: 'exit' },
    }),
    show('ordinary process', { init: false, dispositions: {} }),
  ].join('\n');
}

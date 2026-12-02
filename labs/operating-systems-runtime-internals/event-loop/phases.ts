// The order in which Node's event loop runs callbacks, phase by phase.
//
// Assumptions, from Node.js's event-loop guide and libuv's design notes:
// each iteration runs the timers phase (timers due by the loop's "now", taken
// when the phase starts), then the poll phase (I/O callbacks whose results are
// ready; if nothing else is waiting it blocks until the next I/O result or
// timer), then the check phase (setImmediate callbacks queued before the
// phase began), then the close phase. A timeout below 1 ms counts as 1 ms.
// Each callback runs instantly unless it has a cost, and may schedule more.
// Left out: process.nextTick and promise jobs (the microtasks lesson),
// pending and idle phases, and the thread pool's limit.

export type Kind = 'timeout' | 'immediate' | 'io' | 'close';

/** The phases this model runs, in order, and what each runs. */
export const PHASES = [
  {
    phase: 'timers',
    runs: 'setTimeout and setInterval callbacks that are due',
  },
  { phase: 'poll', runs: 'I/O callbacks whose results are ready; may block' },
  { phase: 'check', runs: 'setImmediate callbacks' },
  { phase: 'close', runs: "close callbacks, such as a socket's 'close'" },
] as const;

export interface Callback {
  name: string;
  kind: Kind;
  /** timeout: delay in ms; io: ms until its result is ready. */
  after?: number;
  /** ms the callback itself takes. */
  cost?: number;
  /** Callbacks it schedules when it runs. */
  then?: Callback[];
}

export interface Ran {
  name: string;
  phase: 'timers' | 'poll' | 'check' | 'close';
  at: number;
}

interface Pending {
  cb: Callback;
  due: number;
  seq: number;
}

export function runLoop(program: Callback[], startup = 0): Ran[] {
  if (!(startup >= 0)) throw new RangeError('startup must not be negative');
  const timers: Pending[] = [];
  const io: Pending[] = [];
  let immediates: Callback[] = [];
  let closes: Callback[] = [];
  let seq = 0;
  let clock = 0;
  const ran: Ran[] = [];
  const schedule = (cb: Callback) => {
    if (!['timeout', 'immediate', 'io', 'close'].includes(cb.kind))
      throw new RangeError(`Unknown kind ${String(cb.kind)}`);
    const after = cb.after ?? 0;
    if (!(after >= 0) || !((cb.cost ?? 0) >= 0))
      throw new RangeError(`after and cost must not be negative (${cb.name})`);
    if (cb.kind === 'timeout')
      timers.push({ cb, due: clock + Math.max(1, after), seq: seq++ });
    else if (cb.kind === 'io') io.push({ cb, due: clock + after, seq: seq++ });
    else if (cb.kind === 'immediate') immediates.push(cb);
    else closes.push(cb);
  };
  const run = (cb: Callback, phase: Ran['phase']) => {
    ran.push({ name: cb.name, phase, at: clock });
    clock += cb.cost ?? 0;
    for (const next of cb.then ?? []) schedule(next);
  };
  const byDue = (a: Pending, b: Pending) => a.due - b.due || a.seq - b.seq;
  program.forEach(schedule);
  clock = startup;
  while (timers.length || io.length || immediates.length || closes.length) {
    const now = clock;
    timers.sort(byDue);
    const due = timers.filter((t) => t.due <= now);
    timers.splice(0, due.length);
    for (const t of due) run(t.cb, 'timers');
    // Poll: block only when nothing else is waiting.
    if (
      !immediates.length &&
      !closes.length &&
      !io.some((p) => p.due <= clock)
    ) {
      const next = Math.min(...[...io, ...timers].map((p) => p.due));
      if (Number.isFinite(next)) clock = Math.max(clock, next);
    }
    io.sort(byDue);
    const ready = io.filter((p) => p.due <= clock);
    for (const p of ready) io.splice(io.indexOf(p), 1);
    for (const p of ready) run(p.cb, 'poll');
    const checks = immediates;
    immediates = [];
    for (const cb of checks) run(cb, 'check');
    const closing = closes;
    closes = [];
    for (const cb of closing) run(cb, 'close');
  }
  return ran;
}

/** Inside an I/O callback, a timeout of 0 and an immediate. */
export const IN_IO: Callback[] = [
  {
    name: 'read done',
    kind: 'io',
    after: 2,
    then: [
      { name: 'timeout', kind: 'timeout', after: 0 },
      { name: 'immediate', kind: 'immediate' },
    ],
  },
];

/** From the main module, before and after the loop's first millisecond. */
export const RACE: Callback[] = [
  { name: 'timeout', kind: 'timeout', after: 0 },
  { name: 'immediate', kind: 'immediate' },
];

export function phasesExample(): string {
  const show = (label: string, ran: Ran[]) =>
    `${label}: ${ran.map((r) => `${r.name} (${r.phase}, ${r.at} ms)`).join(', ')}`;
  return [
    show('inside I/O', runLoop(IN_IO)),
    show('main, loop starts at 0 ms', runLoop(RACE, 0)),
    show('main, loop starts at 1 ms', runLoop(RACE, 1)),
  ].join('\n');
}

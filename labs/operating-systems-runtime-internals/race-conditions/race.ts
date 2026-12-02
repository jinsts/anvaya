// Every interleaving of a few short threads, and the outcomes they reach.
//
// Assumptions: each step below is indivisible, and a scheduler may run any
// thread that can move at any point, so every order of the threads' steps
// that respects each thread's own order is possible. Threads have private
// registers that start at 0; shared variables start at the program's
// values. A thread that reaches `lock` while another thread holds that lock
// cannot move until it is released. Memory is sequentially consistent: the
// reorderings of the architecture multicore lesson are left out.

export type Step =
  | { op: 'load'; reg: string; var: string }
  | { op: 'store'; var: string; reg: string }
  | { op: 'write'; var: string; value: number }
  | { op: 'add'; reg: string; value: number }
  /** Skip the next `count` steps when the register is below `value`. */
  | { op: 'skipIfLess'; reg: string; value: number; count: number }
  | { op: 'lock'; lock: string }
  | { op: 'unlock'; lock: string };

export interface Program {
  shared: Record<string, number>;
  threads: Step[][];
}

export interface State {
  shared: Record<string, number>;
  regs: Record<string, number>[];
  pcs: number[];
  /** Which thread holds each lock. */
  holders: Record<string, number>;
}

export const MAX_STEPS = 24;

export function initial(program: Program): State {
  const steps = program.threads.reduce((n, t) => n + t.length, 0);
  if (program.threads.length < 1 || steps > MAX_STEPS)
    throw new RangeError(
      `A program needs 1 or more threads and at most ${MAX_STEPS} steps`,
    );
  return {
    shared: { ...program.shared },
    regs: program.threads.map(() => ({})),
    pcs: program.threads.map(() => 0),
    holders: {},
  };
}

/** Whether thread `t` can take its next step. */
export function canRun(program: Program, state: State, t: number): boolean {
  const step = program.threads[t]![state.pcs[t]!];
  if (!step) return false;
  if (step.op === 'lock') {
    const holder = state.holders[step.lock];
    if (holder === t)
      throw new RangeError(`Thread ${t} already holds ${step.lock}`);
    return holder === undefined;
  }
  return true;
}

/** Thread `t`'s next step applied to a copy of the state. */
export function run(program: Program, state: State, t: number): State {
  const thread = program.threads[t]!;
  const step = thread[state.pcs[t]!];
  if (!step) throw new RangeError(`Thread ${t} has finished`);
  const next: State = {
    shared: { ...state.shared },
    regs: state.regs.map((r) => ({ ...r })),
    pcs: [...state.pcs],
    holders: { ...state.holders },
  };
  const regs = next.regs[t]!;
  const shared = (name: string) => {
    if (!(name in next.shared))
      throw new RangeError(`No shared variable ${name}`);
  };
  let advance = 1;
  switch (step.op) {
    case 'load':
      shared(step.var);
      regs[step.reg] = next.shared[step.var]!;
      break;
    case 'store':
      shared(step.var);
      next.shared[step.var] = regs[step.reg] ?? 0;
      break;
    case 'write':
      shared(step.var);
      next.shared[step.var] = step.value;
      break;
    case 'add':
      regs[step.reg] = (regs[step.reg] ?? 0) + step.value;
      break;
    case 'skipIfLess':
      if (state.pcs[t]! + 1 + step.count > thread.length)
        throw new RangeError(`A skip runs past the end of thread ${t}`);
      if ((regs[step.reg] ?? 0) < step.value) advance += step.count;
      break;
    case 'lock':
      if (!canRun(program, state, t))
        throw new RangeError(`Thread ${t} cannot take ${step.lock} now`);
      next.holders[step.lock] = t;
      break;
    case 'unlock':
      if (next.holders[step.lock] !== t)
        throw new RangeError(`Thread ${t} does not hold ${step.lock}`);
      delete next.holders[step.lock];
      break;
    default:
      throw new TypeError(
        `Unknown step ${(step as { op: unknown }).op as string}`,
      );
  }
  next.pcs[t] = state.pcs[t]! + advance;
  return next;
}

/** The shared variables, in name order, or "stuck" when no thread can move. */
export function outcomeOf(program: Program, state: State): string {
  const done = state.pcs.every((pc, t) => pc >= program.threads[t]!.length);
  if (!done) return 'stuck';
  return Object.keys(state.shared)
    .sort()
    .map((k) => `${k}=${state.shared[k]}`)
    .join(' ');
}

export interface Outcome {
  outcome: string;
  /** How many schedules end this way. */
  schedules: number;
  /** The first such schedule found, as thread indices in order. */
  example: number[];
}

/** Every schedule of the program, grouped by outcome, in outcome order. */
export function explore(program: Program): Outcome[] {
  const found = new Map<string, Outcome>();
  const visit = (state: State, schedule: number[]) => {
    const runnable = program.threads
      .map((_, t) => t)
      .filter((t) => canRun(program, state, t));
    if (runnable.length === 0) {
      const outcome = outcomeOf(program, state);
      const entry = found.get(outcome);
      if (entry) entry.schedules++;
      else found.set(outcome, { outcome, schedules: 1, example: schedule });
      return;
    }
    for (const t of runnable) visit(run(program, state, t), [...schedule, t]);
  };
  visit(initial(program), []);
  return [...found.values()].sort((a, b) =>
    a.outcome < b.outcome ? -1 : a.outcome > b.outcome ? 1 : 0,
  );
}

/** The distinct outcomes, sorted. */
export function outcomes(program: Program): string[] {
  return explore(program).map((o) => o.outcome);
}

/** Two workers each book the last seat with check-then-act. */
function worker(name: string, locked: boolean): Step[] {
  const body: Step[] = [
    { op: 'load', reg: 'r', var: 'seats' },
    { op: 'skipIfLess', reg: 'r', value: 1, count: 3 },
    { op: 'add', reg: 'r', value: -1 },
    { op: 'store', var: 'seats', reg: 'r' },
    { op: 'write', var: `booked${name}`, value: 1 },
  ];
  return locked
    ? [{ op: 'lock', lock: 'm' }, ...body, { op: 'unlock', lock: 'm' }]
    : body;
}

export const BOOKING: Program = {
  shared: { seats: 1, bookedA: 0, bookedB: 0 },
  threads: [worker('A', false), worker('B', false)],
};
export const LOCKED_BOOKING: Program = {
  shared: { seats: 1, bookedA: 0, bookedB: 0 },
  threads: [worker('A', true), worker('B', true)],
};

export function describeStep(step: Step): string {
  switch (step.op) {
    case 'load':
      return `${step.reg} = ${step.var}`;
    case 'store':
      return `${step.var} = ${step.reg}`;
    case 'write':
      return `${step.var} = ${step.value}`;
    case 'add':
      return `${step.reg} = ${step.reg} ${step.value < 0 ? '−' : '+'} ${Math.abs(step.value)}`;
    case 'skipIfLess':
      return `if ${step.reg} < ${step.value}, skip ${step.count}`;
    case 'lock':
      return `lock ${step.lock}`;
    case 'unlock':
      return `unlock ${step.lock}`;
  }
}

const NAMES = 'AB';
export function raceExample(): string {
  const line = (label: string, program: Program) =>
    `${label}: ${explore(program)
      .map(
        (o) =>
          `${o.outcome} (${o.schedules} schedule${o.schedules === 1 ? '' : 's'}, e.g. ${o.example.map((t) => NAMES[t]).join('')})`,
      )
      .join('; ')}`;
  return [line('unlocked', BOOKING), line('locked', LOCKED_BOOKING)].join('\n');
}

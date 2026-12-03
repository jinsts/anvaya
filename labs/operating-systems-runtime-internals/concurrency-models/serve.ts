// Requests served under three concurrency models, as completion times.
//
// Each request arrives, needs `cpu` ms on a core, then waits `wait` ms (for
// a database, a disk, another service), and is done. A runtime has `cores`
// that run CPU work, at most `slots` requests in progress at once (threads
// in a pool; null for no limit), and either releases the core during a wait
// or keeps it (a wait that blocks the only thread). The models:
//
//   event loop        1 core, no slot limit, waits release the core
//   blocking loop     1 core, no slot limit, waits keep the core
//   thread pool       N threads (slots) on C cores; a waiting thread holds
//                     its slot but not a core
//   M:N (goroutines)  C cores, no slot limit; a waiting goroutine holds
//                     neither
//
// Assumptions: first come, first served for slots and cores; a CPU phase runs
// to the end once it has a core (no time slicing); waits overlap freely.
// Left out: context-switch costs, garbage collection, and what the wait is.

export interface Request {
  arrival: number;
  cpu: number;
  wait: number;
}

export interface Runtime {
  cores: number;
  /** Requests in progress at once; null for no limit. */
  slots: number | null;
  /** Whether a request keeps its core while it waits. */
  waitHoldsCore: boolean;
}

export const MODELS = {
  eventLoop: { cores: 1, slots: null, waitHoldsCore: false },
  blockingLoop: { cores: 1, slots: null, waitHoldsCore: true },
  threadPool: (threads: number, cores: number): Runtime => ({
    cores,
    slots: threads,
    waitHoldsCore: false,
  }),
  goroutines: (cores: number): Runtime => ({
    cores,
    slots: null,
    waitHoldsCore: false,
  }),
} satisfies Record<string, Runtime | ((...n: number[]) => Runtime)>;

type State = 'pending' | 'slot' | 'ready' | 'cpu' | 'wait' | 'done';

export function serve(runtime: Runtime, requests: Request[]): number[] {
  const { cores, slots, waitHoldsCore } = runtime;
  if (!(Number.isInteger(cores) && cores >= 1))
    throw new RangeError('cores must be a whole number of at least 1');
  if (slots !== null && !(Number.isInteger(slots) && slots >= 1))
    throw new RangeError('slots must be null or a whole number of at least 1');
  for (const r of requests)
    for (const key of ['arrival', 'cpu', 'wait'] as const)
      if (!(Number.isFinite(r[key]) && r[key] >= 0))
        throw new RangeError(`${key} must be a finite number, not negative`);
  const state: State[] = requests.map(() => 'pending');
  const end: number[] = requests.map(() => 0);
  const finish: number[] = requests.map(() => 0);
  const holds: boolean[] = requests.map(() => false);
  const slotQueue: number[] = [];
  const readyQueue: number[] = [];
  let freeCores = cores;
  let freeSlots = slots ?? Infinity;
  const finishRequest = (i: number, t: number) => {
    state[i] = 'done';
    finish[i] = t;
    freeSlots++;
    if (holds[i]) freeCores++;
    holds[i] = false;
  };
  let t = 0;
  while (state.some((s) => s !== 'done')) {
    let changed = true;
    while (changed) {
      changed = false;
      requests.forEach((r, i) => {
        if (state[i] === 'cpu' && end[i] === t) {
          changed = true;
          if (r.wait > 0) {
            state[i] = 'wait';
            end[i] = t + r.wait;
            if (!waitHoldsCore) {
              freeCores++;
              holds[i] = false;
            }
          } else finishRequest(i, t);
        } else if (state[i] === 'wait' && end[i] === t) {
          changed = true;
          finishRequest(i, t);
        }
      });
      requests.forEach((r, i) => {
        if (state[i] === 'pending' && r.arrival === t) {
          state[i] = 'slot';
          slotQueue.push(i);
          changed = true;
        }
      });
      while (freeSlots > 0 && slotQueue.length) {
        const i = slotQueue.shift()!;
        freeSlots--;
        state[i] = 'ready';
        readyQueue.push(i);
        changed = true;
      }
      while (freeCores > 0 && readyQueue.length) {
        const i = readyQueue.shift()!;
        freeCores--;
        holds[i] = true;
        state[i] = 'cpu';
        end[i] = t + requests[i]!.cpu;
        changed = true;
      }
    }
    const next = Math.min(
      ...requests.map((r, i) =>
        state[i] === 'pending'
          ? r.arrival
          : state[i] === 'cpu' || state[i] === 'wait'
            ? end[i]!
            : Infinity,
      ),
    );
    if (next === Infinity) break;
    t = next;
  }
  return finish;
}

/** The recording's load: eight requests at once, 5 ms CPU, 50 ms wait. */
export const EIGHT: Request[] = Array.from({ length: 8 }, () => ({
  arrival: 0,
  cpu: 5,
  wait: 50,
}));

export function serveExample(): string {
  const show = (name: string, runtime: Runtime) =>
    `${name}: ${serve(runtime, EIGHT).join(' ')}`;
  return [
    show('event loop', MODELS.eventLoop),
    show('blocking loop', MODELS.blockingLoop),
    show('4 threads on 4 cores', MODELS.threadPool(4, 4)),
    show('goroutines on 4 cores', MODELS.goroutines(4)),
  ].join('\n');
}

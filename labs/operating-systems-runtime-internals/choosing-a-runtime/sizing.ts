// Sizing a service on four runtime models from its load.
//
// Assumptions: requests arrive at a steady rate; each needs cpuMs of CPU and
// then waitMs of waiting that holds no core (a database call). By Little's
// law, requests in progress = rate × (cpuMs + waitMs) / 1000, and the CPU
// needed = rate × cpuMs / 1000 cores. The service should keep CPU use at or
// under a target share of the cores (default 0.7) so queues stay short.
// Thread pool: a platform thread per request in progress, all in one process.
// Virtual threads and goroutines: one carrier or P per core; waiting
// requests hold no thread. Node.js: one event loop per process, each a
// single core, so enough processes to keep each loop under the target.
// Left out: memory per thread or request, garbage collection, blocking
// calls that pin a carrier or block the event loop, and arrival bursts.

export type Runtime = 'thread-pool' | 'virtual-threads' | 'goroutines' | 'node';

export interface Workload {
  /** Requests per second. */
  rate: number;
  cpuMs: number;
  waitMs: number;
  cores: number;
  /** Highest share of the cores to plan to use; default 0.7. */
  target?: number;
}

export interface Plan {
  /** Cores' worth of CPU the load needs. */
  cpu: number;
  /** Requests in progress at once, on average. */
  inFlight: number;
  /** Processes to run. */
  processes: number;
  /** OS threads that run requests, across processes. */
  threads: number;
  /** Whether the load fits under the target on the given cores. */
  fits: boolean;
}

const round = (x: number) => Math.round(x * 1000) / 1000;

export function plan(workload: Workload, runtime: Runtime): Plan {
  const { rate, cpuMs, waitMs, cores, target = 0.7 } = workload;
  for (const [name, v] of [
    ['rate', rate],
    ['cpuMs', cpuMs],
    ['waitMs', waitMs],
  ] as const)
    if (!(Number.isFinite(v) && v >= 0))
      throw new RangeError(`${name} must be a number of at least 0`);
  if (!(Number.isInteger(cores) && cores >= 1))
    throw new RangeError('cores must be a whole number of at least 1');
  if (!(Number.isFinite(target) && target > 0 && target <= 1))
    throw new RangeError('target must be above 0 and at most 1');
  const cpu = round((rate * cpuMs) / 1000);
  const inFlight = round((rate * (cpuMs + waitMs)) / 1000);
  const fits = cpu <= cores * target + 1e-9;
  switch (runtime) {
    case 'thread-pool':
      return {
        cpu,
        inFlight,
        processes: 1,
        threads: Math.max(1, Math.ceil(inFlight - 1e-9)),
        fits,
      };
    case 'virtual-threads':
    case 'goroutines':
      return { cpu, inFlight, processes: 1, threads: cores, fits };
    case 'node': {
      const processes = Math.max(1, Math.ceil(cpu / target - 1e-9));
      return {
        cpu,
        inFlight,
        processes,
        threads: processes,
        fits: fits && processes <= cores,
      };
    }
    default:
      throw new RangeError(`unknown runtime ${String(runtime)}`);
  }
}

/** work's load: 400 requests a second, 5 ms of CPU and a 50 ms wait, on 4 cores. */
export const WORK: Workload = { rate: 400, cpuMs: 5, waitMs: 50, cores: 4 };

export function sizingExample(): string {
  const runtimes: Runtime[] = [
    'thread-pool',
    'virtual-threads',
    'goroutines',
    'node',
  ];
  return runtimes
    .map((r) => {
      const p = plan(WORK, r);
      return `${r}: ${p.processes} process(es), ${p.threads} threads; ${p.inFlight} in flight, ${p.cpu} cores of CPU, fits ${p.fits}`;
    })
    .join('\n');
}

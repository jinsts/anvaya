import { expect, it } from 'vitest';
import type { Plan, Runtime, Workload } from './sizing';
// solve(workload, runtime) sizes a service. CPU = rate × cpuMs / 1000 cores
// and in flight = rate × (cpuMs + waitMs) / 1000 requests, each rounded to
// three decimals; it fits when CPU is at most cores × target (target
// default 0.7). A thread pool runs one process with a thread per request in
// flight, rounded up, at least 1; virtual threads and goroutines run one
// process with one thread per core; Node.js runs one single-threaded
// process per target's share of a core, CPU / target rounded up, at least
// 1, and fits only if those processes also fit on the cores. Throw a
// RangeError for a negative or non-finite rate, cpuMs or waitMs, cores that
// are not a whole number of at least 1, a target outside (0, 1], or an
// unknown runtime.
type Solve = (workload: Workload, runtime: Runtime) => Plan;
const load = (
  rate: number,
  cpuMs: number,
  waitMs: number,
  cores: number,
  target?: number,
): Workload => ({ rate, cpuMs, waitMs, cores, target });

export function contracts(solve: Solve) {
  it('unseen case 1: a thread pool needs a thread per request in flight', () =>
    expect(solve(load(100, 10, 90, 2), 'thread-pool')).toEqual({
      cpu: 1,
      inFlight: 10,
      processes: 1,
      threads: 10,
      fits: true,
    }));

  it('unseen case 2: virtual threads need only a carrier per core', () =>
    expect(solve(load(100, 10, 90, 2), 'virtual-threads')).toEqual({
      cpu: 1,
      inFlight: 10,
      processes: 1,
      threads: 2,
      fits: true,
    }));

  it('unseen case 3: goroutines run on one P per core', () =>
    expect(solve(load(50, 4, 400, 8), 'goroutines')).toEqual({
      cpu: 0.2,
      inFlight: 20.2,
      processes: 1,
      threads: 8,
      fits: true,
    }));

  it('unseen case 4: Node.js runs enough processes to keep each loop under the target', () =>
    expect(solve(load(500, 5, 20, 8), 'node')).toEqual({
      cpu: 2.5,
      inFlight: 12.5,
      processes: 4,
      threads: 4,
      fits: true,
    }));

  it('unseen case 5: a load above the target does not fit, whatever the runtime', () => {
    expect(solve(load(1000, 5, 10, 4), 'thread-pool')).toEqual({
      cpu: 5,
      inFlight: 15,
      processes: 1,
      threads: 15,
      fits: false,
    });
    expect(solve(load(1000, 5, 10, 4), 'node')).toEqual({
      cpu: 5,
      inFlight: 15,
      processes: 8,
      threads: 8,
      fits: false,
    });
  });

  it('unseen case 6: no load still needs one thread and one process', () => {
    expect(solve(load(0, 5, 50, 2), 'thread-pool')).toEqual({
      cpu: 0,
      inFlight: 0,
      processes: 1,
      threads: 1,
      fits: true,
    });
    expect(solve(load(0, 5, 50, 2), 'node').processes).toBe(1);
  });

  it('unseen case 7: a full target fits exactly; partial requests round up to a thread', () => {
    expect(solve(load(400, 5, 0, 2, 1), 'goroutines').fits).toBe(true);
    expect(solve(load(150, 4, 3, 2), 'thread-pool')).toEqual({
      cpu: 0.6,
      inFlight: 1.05,
      processes: 1,
      threads: 2,
      fits: true,
    });
  });

  it('unseen case 8: refuses negative or non-finite loads and bad core counts', () => {
    expect(() => solve(load(-1, 5, 5, 2), 'node')).toThrow(RangeError);
    expect(() => solve(load(10, NaN, 5, 2), 'node')).toThrow(RangeError);
    expect(() => solve(load(10, 5, Infinity, 2), 'node')).toThrow(RangeError);
    expect(() => solve(load(10, 5, 5, 0), 'node')).toThrow(RangeError);
    expect(() => solve(load(10, 5, 5, 1.5), 'node')).toThrow(RangeError);
  });

  it('unseen case 9: refuses a target outside (0, 1] and an unknown runtime', () => {
    expect(() => solve(load(10, 5, 5, 2, 0), 'node')).toThrow(RangeError);
    expect(() => solve(load(10, 5, 5, 2, 1.2), 'node')).toThrow(RangeError);
    expect(() => solve(load(10, 5, 5, 2), 'erlang' as Runtime)).toThrow(
      RangeError,
    );
  });
}

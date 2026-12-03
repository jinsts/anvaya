import { expect, it } from 'vitest';
import type { Delivery, Disposition, Process, Result, Signal } from './signals';
// solve(process, sent) returns what the process does with each signal until
// it ends: dropped (a namespace's init without a handler for it), ignored,
// handled, exited (an "exit" handler, status 0) or killed (status 128 + the
// signal's number), and the status, or null if it is still running.
// Default actions: SIGQUIT terminates with a core dump, SIGCHLD is ignored,
// the rest terminate. SIGKILL kills an init only from an ancestor namespace.
// Throw a RangeError for an unknown signal, disposition or sender, or a
// disposition other than default for SIGKILL.
const proc = (
  init: boolean,
  dispositions: Partial<Record<Signal, Disposition>> = {},
): Process => ({ init, dispositions });
const send = (...sigs: [Signal, Delivery['from']?][]): Delivery[] =>
  sigs.map(([signal, from = 'inside']) => ({ signal, from }));
const outcomes = (r: Result) =>
  r.outcomes.map((o) => `${o.signal} ${o.outcome}`);

export function contracts(
  solve: (process: Process, sent: Delivery[]) => Result,
) {
  it('unseen case 1: SIGINT’s default action kills with status 130', () =>
    expect(solve(proc(false), send(['SIGINT']))).toEqual({
      outcomes: [{ signal: 'SIGINT', outcome: 'killed' }],
      status: 130,
    }));
  it('unseen case 2: SIGQUIT dumps core, and a shell still reports 128 + 3', () =>
    expect(solve(proc(false), send(['SIGQUIT'])).status).toBe(131));
  it('unseen case 3: SIGCHLD is ignored by default and the process runs on', () =>
    expect(solve(proc(false), send(['SIGCHLD'], ['SIGCHLD']))).toEqual({
      outcomes: [
        { signal: 'SIGCHLD', outcome: 'ignored' },
        { signal: 'SIGCHLD', outcome: 'ignored' },
      ],
      status: null,
    }));
  it('unseen case 4: a handler runs each time', () => {
    const r = solve(
      proc(false, { SIGUSR1: 'handle' }),
      send(['SIGUSR1'], ['SIGUSR1']),
    );
    expect(outcomes(r)).toEqual(['SIGUSR1 handled', 'SIGUSR1 handled']);
    expect(r.status).toBeNull();
  });
  it('unseen case 5: init drops signals it has no handler for, from anywhere, but not SIGKILL from an ancestor', () => {
    const r = solve(
      proc(true),
      send(
        ['SIGHUP', 'inside'],
        ['SIGHUP', 'ancestor'],
        ['SIGKILL', 'ancestor'],
      ),
    );
    expect(outcomes(r)).toEqual([
      'SIGHUP dropped',
      'SIGHUP dropped',
      'SIGKILL killed',
    ]);
    expect(r.status).toBe(137);
  });
  it('unseen case 6: SIGKILL from inside its own namespace does not reach init', () =>
    expect(outcomes(solve(proc(true), send(['SIGKILL', 'inside'])))).toEqual([
      'SIGKILL dropped',
    ]));
  it('unseen case 7: init with an exit handler shuts down cleanly, and nothing after counts', () =>
    expect(
      solve(
        proc(true, { SIGINT: 'exit' }),
        send(['SIGINT', 'ancestor'], ['SIGKILL', 'ancestor']),
      ),
    ).toEqual({
      outcomes: [{ signal: 'SIGINT', outcome: 'exited' }],
      status: 0,
    }));
  it('unseen case 8: an ignored SIGPIPE, then SIGHUP’s default action', () => {
    const r = solve(
      proc(false, { SIGPIPE: 'ignore' }),
      send(['SIGPIPE'], ['SIGHUP'], ['SIGUSR1']),
    );
    expect(outcomes(r)).toEqual(['SIGPIPE ignored', 'SIGHUP killed']);
    expect(r.status).toBe(129);
  });
  it('unseen case 9: refuses catching SIGKILL and unknown names', () => {
    expect(() => solve(proc(false, { SIGKILL: 'handle' }), [])).toThrow(
      /SIGKILL/,
    );
    expect(() => solve(proc(false), send(['SIGWINCH' as Signal]))).toThrow(
      RangeError,
    );
    expect(() =>
      solve(proc(false), [{ signal: 'SIGTERM', from: 'outside' as 'inside' }]),
    ).toThrow(/sender/);
    expect(() =>
      solve(proc(false, { SIGTERM: 'catch' as Disposition }), []),
    ).toThrow(/disposition/);
  });
}

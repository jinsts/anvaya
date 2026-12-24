import { describe as group, expect, it } from 'vitest';
import {
  EXAMPLE,
  FAULT_AROUND,
  each,
  faultsExample,
  modelSteps,
  simulate,
  trace,
  type Event,
} from './faults';
import recording from './faults.json';
import overcommit from './overcommit.json';

const w = (process: string, page: number): Event => ({
  op: 'write',
  process,
  page,
});

it('prints the lesson example', () => {
  expect(faultsExample()).toBe(
    'P1 writes page 0: new frame, 0 shared\nP1 writes page 1: new frame, 0 shared\nP1 reads page 2: zero page, 0 shared\nP1 forks P2: no fault, 2 shared\nP2 reads page 0: no fault, 2 shared\nP2 writes page 0: copy, 1 shared\nP1 writes page 0: reuse, 1 shared\nP1 writes page 2: new frame, 1 shared\nP1 reads file page 0: read from disk, 1 shared\nP2 reads file page 0: page cache, 1 shared\nP1 5 minor, 1 major; P2 2 minor, 0 major',
  );
});

group('the model', () => {
  it('takes no fault for a page already mapped writable', () => {
    const t = trace([w('P1', 0), w('P1', 0)]);
    expect(t.map((s) => s.kind)).toEqual(['new frame', 'none']);
  });
  it('write-protects the parent at fork, so its next write faults', () => {
    const t = trace([w('P1', 0), { op: 'fork', parent: 'P1', child: 'P2' }]);
    expect(t.at(-1)!.shared).toBe(1);
    const after = trace([
      w('P1', 0),
      { op: 'fork', parent: 'P1', child: 'P2' },
      w('P1', 0),
    ]);
    expect(after.at(-1)!.kind).toBe('copy');
  });
  it('lets a child that exits release its frames', () => {
    const out = simulate([
      w('P1', 0),
      w('P1', 1),
      { op: 'fork', parent: 'P1', child: 'P2' },
      { op: 'exit', process: 'P2' },
    ]);
    expect(out.shared).toBe(0);
  });
  it('does not give a child the parent’s file pages', () => {
    const t = trace([
      { op: 'read-file', process: 'P1', page: 0 },
      { op: 'fork', parent: 'P1', child: 'P2' },
      { op: 'read-file', process: 'P2', page: 0 },
    ]);
    expect(t.at(-1)!.kind).toBe('page cache');
  });
  it('maps a window of cached file pages on one fault', () => {
    const read = (process: string, page: number): Event => ({
      op: 'read-file',
      process,
      page,
    });
    const t = trace([
      ...each(20, (p) => read('P1', p)),
      { op: 'fork', parent: 'P1', child: 'P2' },
      ...each(20, (p) => read('P2', p)),
    ]);
    // The parent's uncached reads each wait for storage.
    expect(t.slice(0, 20).every((s) => s.kind === 'read from disk')).toBe(true);
    // The child faults on page 0 and page 16 only.
    const child = t.slice(21);
    expect(
      child.flatMap((s, page) => (s.kind === 'none' ? [] : [page])),
    ).toEqual([0, FAULT_AROUND]);
    expect(child.filter((s) => s.kind === 'page cache')).toHaveLength(2);
  });
  it('counts 64 cached pages in four windows of 64 KiB', () => {
    expect(FAULT_AROUND * 4096).toBe(64 * 1024);
    expect(modelSteps(64)['child-file']).toEqual({ minor: 4, major: 0 });
  });
  it('counts every process, including exited ones, in creation order', () => {
    expect(Object.keys(simulate(EXAMPLE).faults)).toEqual(['P1', 'P2']);
  });
  it('refuses events it cannot run', () => {
    expect(() => simulate([w('P9', 0)])).toThrow(/No running process P9/);
    expect(() => simulate([w('P1', 0.5)])).toThrow(RangeError);
  });
});

group('the practice reveals', () => {
  const r = (process: string, page: number): Event => ({
    op: 'read',
    process,
    page,
  });
  it('answers card 01’s prediction', () => {
    expect(
      simulate([
        r('P1', 0),
        r('P1', 1),
        w('P1', 1),
        { op: 'fork', parent: 'P1', child: 'P2' },
        w('P2', 0),
        w('P1', 1),
      ]),
    ).toEqual({
      faults: { P1: { minor: 4, major: 0 }, P2: { minor: 1, major: 0 } },
      shared: 0,
    });
  });
  it('answers card 02 at a small scale: one copy per page written', () => {
    // Eight written pages, a child that only holds them, a parent that
    // writes two: two copies, six frames still shared.
    const pages = each(8, (p) => w('P1', p));
    const out = trace([
      ...pages,
      { op: 'fork', parent: 'P1', child: 'P2' },
      w('P1', 0),
      w('P1', 1),
    ]);
    expect(out.slice(-2).map((s) => s.kind)).toEqual(['copy', 'copy']);
    expect(out.at(-1)!.shared).toBe(6);
  });
});

group('the recording', () => {
  // faults.c takes the steps of recordedSteps over 64 pages and counts its
  // own faults with getrusage. The lesson says every count matched the model.
  const model = modelSteps(64);
  it('matched the model in every step of every round', () => {
    expect(recording.records).toHaveLength(9 * 3);
    for (const r of recording.records)
      expect({ minor: r.minor, major: r.major }).toEqual(model[r.step]);
  });
  it('recorded where it ran', () => {
    expect(recording.environment).toContain('not the owner');
  });
});

group('the overcommit recording', () => {
  // The lesson says one request for twice the RAM was refused, four of
  // three quarters each were granted, and resident memory stayed tiny.
  it('refused the obvious overcommit and granted the sum of the others', () => {
    const o = overcommit.result;
    expect(o.mode).toBe(0);
    expect(o.twiceRam).toBe('refused');
    expect(o.granted).toBe(4);
    // "three times the machine's RAM in promises while using under 2 MiB"
    expect(o.reservedBytes / o.ramBytes).toBeCloseTo(3, 2);
    expect(o.residentBytes).toBeLessThan(2 * 2 ** 20);
  });
});

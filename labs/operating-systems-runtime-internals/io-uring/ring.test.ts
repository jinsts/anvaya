import { describe as group, expect, it } from 'vitest';
import { EXAMPLE, blocking, cqEntries, ring, ringExample } from './ring';
import recording from './ring.json';

it('prints the lesson example', () => {
  expect(ringExample()).toBe(
    'ring: 1 system call, completions cache, index, config, log, all done at tick 5, 4 in flight at once\nblocking: 4 system calls, done at tick 11\nqueue of 8: completion queue of 16',
  );
});

group('the model', () => {
  it('finishes a batch when its slowest operation does', () => {
    const r = ring([{ at: 0, ops: EXAMPLE }], 4);
    expect(r.finished).toBe(Math.max(...EXAMPLE.map((o) => o.takes)));
    expect(blocking(EXAMPLE).finished).toBe(
      EXAMPLE.reduce((t, o) => t + o.takes, 0),
    );
  });
  it('answers card 01’s prediction', () => {
    expect(
      ring(
        [
          {
            at: 0,
            ops: [
              { id: 'x', takes: 6 },
              { id: 'y', takes: 2 },
            ],
          },
          { at: 3, ops: [{ id: 'z', takes: 1 }] },
        ],
        2,
      ),
    ).toEqual({
      order: ['y', 'z', 'x'],
      syscalls: 2,
      peakInFlight: 2,
      finished: 6,
    });
  });
});

group('the ring.c recording', () => {
  // The lesson says: this kernel gave an 8-entry submission queue a
  // 16-entry completion queue, one io_uring_enter submitted all five
  // operations and returned with five completions, the reads returned their
  // lengths and the no-op 0, and the submission queue took exactly 8 entries.
  it('submitted a batch with one call', () => {
    expect(recording.available).toBe(true);
    expect([recording.sqEntries, recording.cqEntries]).toEqual([
      8,
      cqEntries(8),
    ]);
    expect([recording.calls, recording.submitted]).toEqual([1, 5]);
    expect(recording.sqFull).toBe(recording.sqEntries);
  });
  it('completed every operation with its expected result', () => {
    const byId = Object.fromEntries(
      recording.completions!.map((c) => [c.userData, c.result]),
    );
    expect(byId).toEqual({ 1: 4096, 2: 4096, 3: 4096, 4: 100, 5: 0 });
  });
  it('recorded where it ran', () => {
    expect(recording.environment).toContain('not the owner');
  });
});

import { describe as group, expect, it } from 'vitest';
import { EXAMPLE, EXAMPLE_CAPACITY, mesa, queueExample, run } from './queue';
import recording from './buffer.json';

it('prints the lesson example', () => {
  expect(queueExample()).toBe(
    'completions: P put a, C took a, P2 put b, C took b, P put c, C2 took c\nqueue: [], blocked: []\nwith if: C1 reacquires the lock and, having checked once, takes: the queue is empty, an underflow\nwith while: C1 reacquires the lock, checks again, finds the queue empty and waits',
  );
});

group('the queue', () => {
  it('blocks the second producer of the example until a take', () => {
    const half = run(EXAMPLE.slice(0, 2), EXAMPLE_CAPACITY);
    expect(half.blocked).toEqual(['P2']);
  });
  it('never holds more than its capacity', () => {
    const out = run(
      ['a', 'b', 'c', 'd', 'e'].map((item, i) => ({
        thread: `P${i}`,
        op: 'put' as const,
        item,
      })),
      3,
    );
    expect(out.queue).toEqual(['a', 'b', 'c']);
    expect(out.blocked).toEqual(['P3', 'P4']);
  });
  it('answers card 01’s prediction', () => {
    expect(
      run(
        [
          { thread: 'C1', op: 'take' },
          { thread: 'P', op: 'put', item: 'x' },
          { thread: 'P', op: 'put', item: 'y' },
          { thread: 'P', op: 'put', item: 'z' },
          { thread: 'C2', op: 'take' },
        ],
        1,
      ),
    ).toEqual({
      completions: ['P put x', 'C1 took x', 'P put y', 'C2 took y', 'P put z'],
      queue: ['z'],
      blocked: [],
    });
  });
});

group('Mesa semantics', () => {
  it('lets C2 take the item before the signalled C1 runs', () => {
    expect(mesa('if')[2]).toContain('C2 takes it');
    expect(mesa('if').at(-1)).toContain('underflow');
    expect(mesa('while').at(-1)).toContain('waits');
  });
});

group('the buffer.c recording', () => {
  // The lesson says: in every round about 3,000 wakeups found the queue
  // empty, 2–3% of consumer waits, and every item was taken once (the
  // program checks it).
  it('woke consumers to an empty queue thousands of times', () => {
    expect(recording.records).toHaveLength(5);
    for (const r of recording.records) {
      expect(r.emptyWakeups).toBeGreaterThan(2500);
      expect(r.emptyWakeups).toBeLessThan(4500);
      expect(r.emptyWakeups / r.consumerWaits).toBeGreaterThan(0.02);
      expect(r.emptyWakeups / r.consumerWaits).toBeLessThan(0.035);
    }
  });
  it('recorded where it ran', () => {
    expect(recording.environment).toContain('not the owner');
  });
});

import { expect, it } from 'vitest';
import { EXAMPLE, EXAMPLE_CAPACITY, run, type Event } from './queue';
import { trace } from './trace';

/** Every state in which the lock scene must agree with the queue model. */
function agrees(events: Event[], capacity: number) {
  const frames = trace(events, capacity);
  events.forEach((_, i) => {
    const expected = run(events.slice(0, i + 1), capacity);
    const last = frames.filter((f) => f.event === i).at(-1)!;
    expect(last.queue).toEqual(expected.queue);
    expect(last.blocked).toEqual(expected.blocked);
    expect(
      frames
        .filter((f) => f.event <= i)
        .flatMap((f) => (f.completed ? [f.completed] : [])),
    ).toEqual(expected.completions);
  });
  for (const f of frames) {
    expect(f.queue.length).toBeLessThanOrEqual(capacity);
    const holders = Object.values(f.places).filter((p) => p === 'lock');
    expect(holders.length).toBeLessThanOrEqual(1);
    const asleep = Object.keys(f.places).filter((t) =>
      f.places[t]!.startsWith('not_'),
    );
    expect(asleep.sort()).toEqual([...f.blocked].sort());
  }
}

it('agrees with the queue model after every event of the example', () => {
  agrees(EXAMPLE, EXAMPLE_CAPACITY);
});

it('agrees with the queue model on 300 generated event orders', () => {
  let seed = 7;
  const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 300; round++) {
    const capacity = 1 + next(3);
    const events: Event[] = [];
    for (let i = 0; i < 14; i++) {
      const blocked = run(events, capacity).blocked;
      const free = ['T1', 'T2', 'T3', 'T4', 'T5'].filter(
        (t) => !blocked.includes(t),
      );
      if (!free.length) break;
      const thread = free[next(free.length)]!;
      events.push(
        next(2) ? { thread, op: 'put', item: `i${i}` } : { thread, op: 'take' },
      );
    }
    agrees(events, capacity);
  }
});

it('shows P2 asleep with its item until C signals, then checking again', () => {
  const frames = trace(EXAMPLE, EXAMPLE_CAPACITY);
  const asleep = frames.find((f) => f.action === 'wait')!;
  expect(asleep.places.P2).toBe('not_full');
  expect(asleep.items.b).toEqual({ thread: 'P2' });
  const again = frames.find((f) => f.text.includes('checks again'))!;
  expect([again.event, again.thread]).toEqual([2, 'P2']);
  expect(again.places).toMatchObject({ P2: 'lock', C: 'outside' });
});

it('rejects what the queue model rejects', () => {
  expect(() => trace(EXAMPLE, 0)).toThrow(RangeError);
  expect(() =>
    trace(
      [
        { thread: 'C', op: 'take' },
        { thread: 'C', op: 'take' },
      ],
      1,
    ),
  ).toThrow(RangeError);
});

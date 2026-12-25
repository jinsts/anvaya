// The bounded queue of `queue.ts` one line of buffer.c at a time: which
// thread holds the lock, which are asleep on which condition variable, and
// where each item is, for the lesson's step-through scene.
//
// Assumption: a signalled thread takes the lock before any other thread
// arrives. Real condition variables do not promise this (`mesa` in queue.ts);
// it makes the events alone decide the outcome, so every trace must end each
// event in the same state as `run`, which the tests check.
import { run, type Event } from './queue';

export type Place = 'outside' | 'lock' | 'not_full' | 'not_empty';
export type Action = 'check' | 'wait' | 'move' | 'signal';
export type ItemAt = { thread: string } | { slot: number };

export interface Frame {
  /** Index of the event that led here; -1 before the first. */
  event: number;
  thread: string | null;
  op: Event['op'] | null;
  action: Action | null;
  text: string;
  places: Record<string, Place>;
  items: Record<string, ItemAt>;
  queue: string[];
  /** Threads asleep, in the order they blocked. */
  blocked: string[];
  completed: string | null;
}

export function trace(events: Event[], capacity: number): Frame[] {
  run(events, capacity); // Rejects the same invalid input.
  const places: Record<string, Place> = {};
  for (const e of events) places[e.thread] = 'outside';
  const queue: string[] = [];
  const asleep: Event[] = [];
  const inHand: Record<string, string> = {};
  const frames: Frame[] = [];

  const record = (
    event: number,
    e: Event | null,
    action: Action | null,
    text: string,
    completed: string | null = null,
  ) => {
    const items: Record<string, ItemAt> = {};
    queue.forEach((item, slot) => (items[item] = { slot }));
    for (const [thread, item] of Object.entries(inHand))
      items[item] = { thread };
    frames.push({
      event,
      thread: e?.thread ?? null,
      op: e?.op ?? null,
      action,
      text,
      places: { ...places },
      items,
      queue: [...queue],
      blocked: asleep.map((w) => w.thread),
      completed,
    });
  };

  /** One pass of put or take, from holding the lock to releasing it. */
  const pass = (index: number, e: Event, again: boolean) => {
    const { thread } = e;
    const mustWait =
      e.op === 'put' ? queue.length === capacity : queue.length === 0;
    const condition = e.op === 'put' ? 'not_full' : 'not_empty';
    const state =
      e.op === 'put'
        ? `the queue ${mustWait ? 'is full' : 'has room'}`
        : `the queue ${mustWait ? 'is empty' : 'has an item'}`;
    places[thread] = 'lock';
    if (e.op === 'put') inHand[thread] = e.item;
    record(
      index,
      e,
      'check',
      `${thread} ${again ? 'wakes, takes the lock back and checks again' : 'takes the lock and checks'}: ${state}, so it ${mustWait ? 'must wait' : 'can go on'}.`,
    );
    if (mustWait) {
      places[thread] = condition;
      asleep.push(e);
      record(
        index,
        e,
        'wait',
        `${thread} waits on ${condition}: it releases the lock and falls asleep in one step.`,
      );
      return;
    }
    if (e.op === 'put') {
      delete inHand[thread];
      queue.push(e.item);
      record(
        index,
        e,
        'move',
        `${thread} puts ${e.item} in the queue.`,
        `${thread} put ${e.item}`,
      );
    } else {
      const item = queue.shift()!;
      inHand[thread] = item;
      record(
        index,
        e,
        'move',
        `${thread} takes ${item} out of the queue.`,
        `${thread} took ${item}`,
      );
    }
    const signalled = e.op === 'put' ? 'not_empty' : 'not_full';
    const next = asleep.findIndex((w) => places[w.thread] === signalled);
    const woken = next === -1 ? undefined : asleep[next]!;
    places[thread] = 'outside';
    record(
      index,
      e,
      'signal',
      `${thread} signals ${signalled} and releases the lock: ${woken ? `${woken.thread} can wake` : 'nobody is waiting there'}.`,
    );
    if (e.op === 'take') delete inHand[thread];
    if (woken) {
      asleep.splice(next, 1);
      pass(index, woken, true);
    }
  };

  record(-1, null, null, 'All threads are outside and the queue is empty.');
  events.forEach((e, index) => pass(index, e, false));
  return frames;
}

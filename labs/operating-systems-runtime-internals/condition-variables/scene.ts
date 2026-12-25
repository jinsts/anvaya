// The lesson's animated scene: the bounded queue's events, one line of
// buffer.c at a time, from the tested lock trace.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, EXAMPLE_CAPACITY, describeEvent } from './queue';
import { trace, type Action, type Place } from './trace';

export const states = trace(EXAMPLE, EXAMPLE_CAPACITY);
const THREADS = [...new Set(EXAMPLE.map((e) => e.thread))];
const TONES = { P: 'blue', P2: 'violet', C: 'green', C2: 'rose' } as const;
const decks: Deck[] = [
  {
    id: 'outside',
    x: 0,
    y: 0,
    cols: 4,
    rows: 2,
    label: 'Outside',
    tone: 'blue',
  },
  { id: 'lock', x: 5.4, y: 0, cols: 1, rows: 2, label: 'Lock', tone: 'teal' },
  {
    id: 'not_full',
    x: 0,
    y: 4,
    cols: 2,
    rows: 2,
    label: 'Asleep: not_full',
    tone: 'rose',
  },
  {
    id: 'queue',
    x: 3.4,
    y: 4,
    cols: EXAMPLE_CAPACITY,
    label: 'Queue',
    tone: 'amber',
  },
  {
    id: 'not_empty',
    x: 5.8,
    y: 4,
    cols: 2,
    label: 'Asleep: not_empty',
    tone: 'rose',
  },
];
/** The prediction is about this event: C2 takes from an empty queue. */
export const ASKED = 4;
const revealed = states.findLast((s) => s.event === ASKED)!.blocked;

function frame(state: (typeof states)[number], i: number): Frame {
  const colOf = (thread: string, place: Place) =>
    place === 'outside'
      ? THREADS.indexOf(thread)
      : place === 'lock'
        ? 0
        : state.blocked
            .filter((t) => state.places[t] === place)
            .indexOf(thread);
  const spot = (thread: string) => {
    const place = state.places[thread]!;
    return { deck: place, col: colOf(thread, place) };
  };
  return {
    chapter: Math.max(state.event, 0),
    text: state.text,
    decks,
    blocks: [
      ...THREADS.map((thread): Block => ({
        id: thread,
        ...spot(thread),
        label: thread,
        shape: 'pawn',
        tone: TONES[thread as keyof typeof TONES],
        state: state.thread === thread ? 'active' : undefined,
      })),
      ...Object.entries(state.items).map(([item, at]): Block => ({
        id: `item ${item}`,
        ...('slot' in at
          ? { deck: 'queue', col: at.slot }
          : { ...spot(at.thread), row: 1 }),
        label: item,
        tone: 'amber',
      })),
    ],
    at: state.action ? [`${state.op} ${state.action}`] : [],
    stats: {
      'in the queue': state.queue.join(', ') || 'nothing',
      asleep: state.blocked.join(', ') || 'nobody',
    },
    ask:
      states[i + 1]?.event === ASKED && state.event === ASKED - 1
        ? {
            question:
              'C2 now wants to take an item. Who is asleep right after?',
            options: ['Nobody', 'P2', 'C2'],
            answer: revealed.join(', ') || 'Nobody',
            why: 'The queue is empty, so C2 waits on not_empty.',
          }
        : undefined,
  };
}

/** put and take as they stand in buffer.c, each line with its action. */
function listing(source: string, op: 'put' | 'take') {
  const start = source.search(new RegExp(`^static \\w+ ${op}\\(`, 'm'));
  const lines = source
    .slice(start, source.indexOf('\n}', start) + 2)
    .split('\n');
  const marks: Record<Action, string> = {
    check: 'while (count',
    wait: 'pthread_cond_wait',
    move: op === 'put' ? '= value;' : 'long value =',
    signal: 'pthread_cond_signal',
  };
  const actionOf = (line: string) =>
    (Object.keys(marks) as Action[]).find((a) => line.includes(marks[a]));
  return {
    title: `${op} in buffer.c`,
    lines: lines.map((text) => {
      const action = actionOf(text);
      return [action ? `${op} ${action}` : '', text] as const;
    }),
  };
}

export function queueScene(source: string): Scene {
  return {
    title: 'Waiting without holding the lock',
    note: `The tested model, with room for ${EXAMPLE_CAPACITY} item. P and P2 produce, C and C2 consume. A woken thread always gets the lock next here; real ones may not.`,
    chapters: EXAMPLE.map(describeEvent),
    listings: [listing(source, 'put'), listing(source, 'take')],
    frames: states.map(frame),
  };
}

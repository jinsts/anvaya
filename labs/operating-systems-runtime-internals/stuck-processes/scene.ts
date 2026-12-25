// The lesson's animated scene: serve's threads are asked one by one what
// they are waiting for. The diagnoses are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, diagnose, type Diagnosis } from './diagnose';

export const FOUND = EXAMPLE.map((t) => diagnose(t.evidence));
const SHORT = ['w1', 'w2', 'lis', 'flu', 'hlp'];
const PLACES: {
  id: Diagnosis;
  x: number;
  y: number;
  cols: number;
  label: string;
  tone: Deck['tone'];
}[] = [
  { id: 'cpu-spin', x: 0, y: 3.2, cols: 1, label: 'Uses a CPU', tone: 'rose' },
  {
    id: 'lock-wait',
    x: 2.6,
    y: 3.2,
    cols: 1,
    label: 'Waits: lock',
    tone: 'amber',
  },
  {
    id: 'blocked-io',
    x: 5.2,
    y: 3.2,
    cols: 2,
    label: 'Waits: I/O',
    tone: 'teal',
  },
  { id: 'zombie', x: 8.8, y: 3.2, cols: 1, label: 'Exited', tone: 'violet' },
];
const decks: Deck[] = [
  {
    id: 'serve',
    x: 1.6,
    y: 0,
    cols: EXAMPLE.length,
    label: 'serve does not answer',
    names: SHORT,
    tone: 'blue',
  },
  ...PLACES.map((p): Deck => p),
];
/** The first `known` threads are sorted; `looking` reads the next one. */
function frame(
  chapter: number,
  known: number,
  looking: number | null,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const seat = new Map<string, number>();
  const blocks = EXAMPLE.map((t, i): Block => {
    const place = i < known ? FOUND[i]! : 'serve';
    const col = i < known ? (seat.get(place) ?? 0) : i;
    seat.set(place, col + 1);
    return {
      id: t.name,
      deck: place,
      col,
      label: SHORT[i]!,
      shape: 'pawn',
      tone: PLACES.find((p) => p.id === place)?.tone ?? 'blue',
      state: i === looking ? 'active' : undefined,
    };
  });
  const e = looking === null ? null : EXAMPLE[looking]!.evidence;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    tags: blocks
      .filter((b) => b.state)
      .map((b) => ({
        id: 'asked',
        deck: b.deck,
        col: b.col,
        label: 'this one',
      })),
    stats: {
      state: e?.state ?? '–',
      'system call': e?.syscall ?? '–',
      'CPU ticks gained': e?.cpuTicks ?? '–',
    },
  };
}

export const scene: Scene = {
  title: 'Five threads, one question',
  note: 'The lesson’s five threads with invented readings, diagnosed by the tested model: two workers, the listener, the flusher and a helper process.',
  chapters: ['The workers', 'Waiting for I/O', 'The helper'],
  frames: [
    frame(
      0,
      0,
      null,
      'The process is alive and silent. Instead of restarting it, ask each thread what it is waiting for.',
    ),
    frame(
      0,
      0,
      0,
      'worker-1: state R, no system call, and its CPU time keeps growing.',
    ),
    frame(
      0,
      1,
      0,
      'It waits for nothing. It is computing, perhaps in a loop that never ends.',
    ),
    frame(0, 1, 1, 'worker-2: asleep, in the system call futex.', {
      question: 'What is worker-2 waiting for?',
      options: ['A lock', 'The disk', 'A CPU'],
      answer: 'A lock',
      why: 'A contended lock sleeps in futex, as the mutexes lesson showed.',
    }),
    frame(0, 2, 1, 'A lock. So the next question is which thread holds it.'),
    frame(1, 2, 2, 'The listener sleeps in epoll_wait.'),
    frame(
      1,
      3,
      2,
      'It waits for connections. For a listener that is normal, no sign of trouble.',
    ),
    frame(
      1,
      3,
      3,
      'The flusher is in state D, inside fsync. Ordinary signals cannot interrupt that.',
    ),
    frame(1, 4, 3, 'It waits for the storage to confirm a write.'),
    frame(2, 4, 4, 'The helper is in state Z.', {
      question: 'What does a zombie need?',
      options: ['A kill -9', 'Its parent to wait for it'],
      answer: 'Its parent to wait for it',
      why: 'It has already exited. Only its exit status is left, for the parent to collect.',
    }),
    frame(
      2,
      5,
      4,
      'It exited long ago, and nobody collected its status. Five threads, four different next steps.',
    ),
  ],
};

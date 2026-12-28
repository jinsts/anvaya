// The lesson's animated scene: three workers and two permits, from the
// tested semaphore after each event.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { SEM_EXAMPLE, semaphore } from './semaphore';

export const PERMITS = 2;
const WORKERS = ['A', 'B', 'C'];
const TONES = ['blue', 'violet', 'green'] as const;
/** The first `n` events: who holds a permit, who is blocked, what is left. */
export function after(n: number) {
  const events = SEM_EXAMPLE.slice(0, n);
  const { proceeded, waiting, value } = semaphore(events, PERMITS);
  const posted = events.filter((e) => e.op === 'post').map((e) => e.thread);
  return {
    holding: proceeded.filter((t) => !posted.includes(t)),
    waiting,
    value,
  };
}
const decks: Deck[] = [
  { id: 'outside', x: 0, y: 0, cols: 3, label: 'Workers', tone: 'blue' },
  {
    id: 'permits',
    x: 4.8,
    y: 0,
    cols: PERMITS,
    label: 'Permits left',
    tone: 'amber',
  },
  {
    id: 'using',
    x: 0,
    y: 2.9,
    cols: PERMITS,
    label: 'Using a connection',
    tone: 'teal',
  },
  {
    id: 'blocked',
    x: 4,
    y: 2.9,
    cols: 2,
    label: 'Blocked in wait',
    tone: 'rose',
  },
];
// A worker keeps its place while it holds a permit.
const SEAT: Record<string, number> = { A: 0, B: 1, C: 0 };
function frame(
  n: number,
  chapter: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { holding, waiting, value } = after(n);
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...WORKERS.map((name, i): Block => ({
        id: name,
        deck: holding.includes(name)
          ? 'using'
          : waiting.includes(name)
            ? 'blocked'
            : 'outside',
        col: holding.includes(name)
          ? SEAT[name]!
          : waiting.includes(name)
            ? waiting.indexOf(name)
            : i,
        z: holding.includes(name) ? 1 : 0,
        label: name,
        shape: 'pawn',
        tone: TONES[i]!,
        state: SEM_EXAMPLE[n - 1]?.thread === name ? 'active' : undefined,
      })),
      // Two permits, each on the pile or under the worker that holds it.
      ...Array.from({ length: PERMITS }, (_, i): Block => {
        const holder = holding.find((t) => SEAT[t] === i);
        return {
          id: `permit ${i}`,
          deck: holder ? 'using' : 'permits',
          col: i,
          label: '1',
          tone: 'amber',
        };
      }),
    ],
    stats: { count: value, blocked: waiting.join(', ') || 'nobody' },
  };
}

export const scene: Scene = {
  title: 'Two permits, three workers',
  note: 'The tested model. A cube is one permit; a worker stands on the one it holds.',
  chapters: ['wait', 'post'],
  frames: [
    frame(
      0,
      0,
      'Two database connections, so the semaphore starts at 2: two permits.',
    ),
    frame(1, 0, 'A calls wait. A permit is left, so A takes it and goes on.'),
    frame(2, 0, 'B takes the other. The count is 0.', {
      question: 'C calls wait. What happens?',
      options: ['The count becomes −1', 'C blocks'],
      answer: 'C blocks',
      why: 'A POSIX semaphore’s count never goes below 0. The caller sleeps instead.',
    }),
    frame(3, 0, 'No permit is left, so C blocks inside wait.'),
    frame(
      4,
      1,
      'A is done and calls post. The permit goes straight to C, and the count stays 0.',
    ),
    frame(
      5,
      1,
      'B posts as well. Nobody is waiting now, so the count rises to 1.',
    ),
  ],
};

// The lesson's animated scene: one ping-pong round trip on one CPU. The steps
// and the two switches are the tested model's ROUND_TRIP.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { ROUND_TRIP } from './switches';

type Task = 'A' | 'B';
const other = (task: Task): Task => (task === 'A' ? 'B' : 'A');
interface State {
  running: Task;
  ping: boolean;
  pong: boolean;
  switches: number;
}
/** What is where after the first `done` steps of the round trip. */
export function after(done: number): State {
  const state: State = { running: 'A', ping: false, pong: false, switches: 0 };
  for (const { who, step, switches } of ROUND_TRIP.slice(0, done)) {
    const pipe = who === 'A' ? 'ping' : 'pong';
    if (step.startsWith('writes')) state[pipe] = true;
    if (step.startsWith('returns'))
      state[who === 'A' ? 'pong' : 'ping'] = false;
    if (switches) {
      state.running = other(who);
      state.switches += 1;
    }
  }
  return state;
}

const TONE = { A: 'blue', B: 'violet' } as const;
const decks: Deck[] = [
  { id: 'cpu', x: 0, y: 0, cols: 2, label: 'On the CPU', tone: 'green' },
  {
    id: 'blocked',
    x: 4.4,
    y: 0,
    cols: 2,
    label: 'Blocked in read',
    tone: 'rose',
  },
  { id: 'ping', x: 0, y: 3.6, cols: 1, label: 'Ping pipe', tone: 'teal' },
  { id: 'pong', x: 2.6, y: 3.6, cols: 1, label: 'Pong pipe', tone: 'teal' },
];

function frame(
  chapter: number,
  done: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { running, ping, pong, switches } = after(done);
  const last = ROUND_TRIP[done - 1];
  // A task and the registers it is using, or that the kernel saved for it.
  const task = (name: Task): Block[] => {
    const deck = name === running ? 'cpu' : 'blocked';
    return [
      {
        id: `task ${name}`,
        deck,
        col: 0,
        label: name,
        shape: 'pawn',
        tone: TONE[name],
        state: name === running ? 'active' : undefined,
      },
      {
        id: `registers ${name}`,
        deck,
        col: 1,
        label: `r${name}`,
        tone: TONE[name],
        state: last?.switches ? 'active' : undefined,
      },
    ];
  };
  const byte = (pipe: 'ping' | 'pong', full: boolean): Block[] =>
    full
      ? [
          {
            id: `byte ${pipe}`,
            deck: pipe,
            col: 0,
            label: '1 B',
            tone: 'amber',
            state: last?.step.startsWith('writes') ? 'active' : undefined,
          },
        ]
      : [];
  return {
    chapter,
    text,
    decks,
    blocks: [
      ...task('A'),
      ...task('B'),
      ...byte('ping', ping),
      ...byte('pong', pong),
    ],
    stats: { 'context switches': switches },
    ask,
  };
}

export const scene: Scene = {
  title: 'One round trip, two switches',
  note: 'The tested model’s steps for two tasks pinned to one CPU. rA and rB stand for a task’s registers, in use or saved. Real wake-ups can preempt earlier.',
  chapters: ['A sends', 'B answers', 'Back to A'],
  frames: [
    frame(
      0,
      0,
      'Two tasks share one CPU. A is running. B is blocked, waiting for a byte in the ping pipe.',
    ),
    frame(
      0,
      1,
      'A writes a byte. B could go on now, but the CPU is busy with A.',
    ),
    frame(
      0,
      2,
      'A reads the pong pipe. It is empty, so A blocks. The kernel saves A’s registers and loads B’s: one context switch.',
    ),
    frame(
      1,
      3,
      'B continues exactly where it stopped, inside its read, and takes the byte.',
    ),
    frame(1, 4, 'B writes its answer into the other pipe.', {
      question:
        'B will now wait for the next ping. How many switches does one full round trip make?',
      options: ['1', '2', '4'],
      answer: String(after(ROUND_TRIP.length).switches),
      why: 'One when A blocks and one when B blocks. The writes and reads that succeed switch nothing.',
    }),
    frame(
      1,
      5,
      'B reads an empty pipe and blocks. The second switch swaps the registers back.',
    ),
    frame(
      2,
      6,
      'A finds the byte. A timer around this loop measures two switches, plus two writes and two reads that are timed separately and subtracted.',
    ),
  ],
};

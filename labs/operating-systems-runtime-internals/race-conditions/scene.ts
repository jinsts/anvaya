// The lesson's animated scene: one schedule that sells the last seat twice,
// and the same workers with a lock, each step run by the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  BOOKING,
  LOCKED_BOOKING,
  canRun,
  describeStep,
  initial,
  run,
  type Program,
  type State,
} from './race';

const A = 0;
const B = 1;
const PROGRAMS = [BOOKING, LOCKED_BOOKING];

/** The state after a schedule, given as thread numbers in order. */
export function after(program: Program, schedule: number[]): State {
  return schedule.reduce((s, t) => run(program, s, t), initial(program));
}

function draw(chapter: number, state: State, acting: number | null) {
  const locked = chapter === 1;
  const holder = state.holders.m;
  const decks: Deck[] = [
    { id: 'seats', x: 0, y: 0, cols: 1, label: 'Seats', tone: 'amber' },
    {
      id: 'booked',
      x: 2.4,
      y: 0,
      cols: 2,
      label: 'Booked by',
      names: ['A', 'B'],
      tone: 'green',
    },
    ...(['A', 'B'] as const).map((name, i): Deck => ({
      id: `worker ${name}`,
      x: i * 3.6,
      y: 2.9,
      cols: 2,
      label: `Worker ${name}`,
      names: ['', 'r'],
      tone: i === 0 ? 'blue' : 'violet',
    })),
    ...(locked
      ? [
          {
            id: 'lock',
            x: 6,
            y: 0,
            cols: 1,
            label: 'Lock m',
            tone: 'teal' as const,
          },
        ]
      : []),
  ];
  const values = ['seats', 'bookedA', 'bookedB'];
  const blocks: Block[] = [
    ...values.map((name, col): Block => ({
      id: `value of ${name}`,
      deck: name === 'seats' ? 'seats' : 'booked',
      col: Math.max(col - 1, 0),
      label: String(state.shared[name]),
      tone: name === 'seats' ? 'amber' : 'green',
      state: name !== 'seats' && state.shared[name] === 0 ? 'muted' : undefined,
    })),
    ...(['A', 'B'] as const).flatMap((name, t): Block[] => [
      {
        id: name,
        deck: holder === t ? 'lock' : `worker ${name}`,
        col: 0,
        label: name,
        shape: 'pawn',
        tone: t === 0 ? 'blue' : 'violet',
        state: acting === t ? 'active' : undefined,
      },
      ...(state.regs[t]!.r === undefined
        ? []
        : [
            {
              id: `r of ${name}`,
              deck: `worker ${name}`,
              col: 1,
              label: String(state.regs[t]!.r),
              tone: t === 0 ? ('blue' as const) : ('violet' as const),
            },
          ]),
    ]),
  ];
  return {
    decks,
    blocks,
    stats: {
      'seats left': state.shared.seats!,
      'bookings made': state.shared.bookedA! + state.shared.bookedB!,
    },
  };
}
function frame(
  chapter: number,
  schedule: number[],
  acting: number | null,
  lines: number[],
  text: string,
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    ...draw(chapter, after(PROGRAMS[chapter]!, schedule), acting),
    at: acting === null ? [] : lines.map((l) => `${chapter} ${acting} ${l}`),
    ask,
  };
}

/** A and B both read first; then A finishes; then B finishes. */
export const BAD = [A, B, A, A, A, A, B, B, B, B];
/** A runs its whole critical section, then B runs. */
export const GOOD = [A, A, A, A, A, A, A, B, B, B, B];
const afterA = GOOD.slice(0, 7);
export const blocked = !canRun(
  LOCKED_BOOKING,
  after(LOCKED_BOOKING, GOOD.slice(0, 2)),
  B,
);

export const scene: Scene = {
  title: 'Two workers, one seat',
  note: 'One schedule of the booking program, and one of its locked version, run by the tested model. r is a worker’s own register.',
  chapters: ['No lock', 'With a lock'],
  listings: PROGRAMS.flatMap((program, p) =>
    program.threads.map((steps, t) => ({
      title: `Worker ${'AB'[t]}${p === 1 ? ', with a lock' : ''}`,
      lines: steps.map(
        (step, i) => [`${p} ${t} ${i}`, describeStep(step)] as const,
      ),
    })),
  ),
  frames: [
    frame(
      0,
      [],
      null,
      [],
      'One seat is left. Two workers handle a booking each.',
    ),
    frame(0, BAD.slice(0, 1), A, [0], 'Worker A reads the count: 1.'),
    frame(
      0,
      BAD.slice(0, 2),
      B,
      [0],
      'Before A does anything with it, the scheduler lets B run. B reads the count too: still 1.',
    ),
    frame(
      0,
      BAD.slice(0, 5),
      A,
      [1, 2, 3],
      'A goes on: 1 is enough, subtract, store. The shared count is now 0.',
    ),
    frame(
      0,
      BAD.slice(0, 6),
      A,
      [4],
      'A records its booking. No seat is left.',
      {
        question: 'B runs again. Will it notice?',
        options: ['Yes, it sees 0', 'No, it uses its old 1'],
        answer: 'No, it uses its old 1',
        why: 'B has already read the count. Nothing makes it read again.',
      },
    ),
    frame(
      0,
      BAD.slice(0, 9),
      B,
      [1, 2, 3],
      'B checks its register, finds 1, and stores 0 over the 0 that is there.',
    ),
    frame(
      0,
      BAD,
      B,
      [4],
      'B books as well. One seat, two bookings, and no step was wrong by itself.',
    ),
    frame(
      1,
      GOOD.slice(0, 1),
      A,
      [0],
      'The same two workers with a lock. A takes it, and stands on the platform.',
    ),
    frame(1, GOOD.slice(0, 2), A, [1], 'A reads the count: 1.'),
    frame(
      1,
      GOOD.slice(0, 2),
      B,
      [0],
      'B is scheduled in the same bad moment. The lock is taken, so B cannot move.',
      {
        question: 'What will B read once it gets the lock?',
        options: ['0', '1'],
        answer: '0',
        why: 'A releases the lock only after it has stored the new count.',
      },
    ),
    frame(
      1,
      afterA,
      A,
      [2, 3, 4, 5, 6],
      'A finishes check, store and booking, then releases the lock.',
    ),
    frame(
      1,
      GOOD.slice(0, 9),
      B,
      [0, 1],
      'Now B takes the lock and reads. The count is 0.',
    ),
    frame(
      1,
      GOOD,
      B,
      [2, 6],
      'The check fails, B skips the booking and releases the lock. One seat, one booking.',
    ),
  ],
};

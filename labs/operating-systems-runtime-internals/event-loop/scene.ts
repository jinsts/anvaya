// The lesson's animated scene: a timeout of 0 against an immediate, from an
// I/O callback and from the main module. The orders are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { IN_IO, PHASES, RACE, runLoop } from './phases';

export const RUNS = [runLoop(IN_IO), runLoop(RACE, 0), runLoop(RACE, 1)];
const COL = Object.fromEntries(PHASES.map((p, i) => [p.phase, i]));
const LOOK = {
  'read done': { label: 'R', tone: 'amber', phase: 'poll' },
  timeout: { label: 'T', tone: 'violet', phase: 'timers' },
  immediate: { label: 'I', tone: 'teal', phase: 'check' },
} as const;
type Name = keyof typeof LOOK;
const decks: Deck[] = [
  {
    id: 'loop',
    x: 0,
    y: 0,
    cols: PHASES.length,
    rows: 2,
    label: 'One round of the loop',
    names: PHASES.map((p) => p.phase.replace('timers', 'timer')),
    tone: 'blue',
  },
  {
    id: 'ran',
    x: 0.6,
    y: 3.9,
    cols: 3,
    label: 'Has run, in order',
    names: ['1', '2', '3'],
    tone: 'green',
  },
];
function frame(
  chapter: number,
  phase: string,
  ms: number,
  ran: number,
  waiting: Name[],
  text: string,
  ask?: Frame['ask'],
): Frame {
  const done = RUNS[chapter]!.slice(0, ran).map((r) => r.name as Name);
  const cube = (
    name: Name,
    deck: string,
    col: number,
    active: boolean,
  ): Block => ({
    id: name,
    deck,
    col,
    label: LOOK[name].label,
    tone: LOOK[name].tone,
    state: active ? 'active' : undefined,
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...waiting.map((n) => cube(n, 'loop', COL[LOOK[n].phase]!, false)),
      ...done.map((n, i) => cube(n, 'ran', i, i === done.length - 1)),
      {
        id: 'thread',
        deck: 'loop',
        col: COL[phase]!,
        row: 1,
        label: 'L',
        shape: 'pawn',
        tone: 'rose',
      },
    ],
    stats: { time: `${ms} ms`, phase },
  };
}
const at = (run: number, i: number) => RUNS[run]![i]!.at;

export const scene: Scene = {
  title: 'Timeout or immediate?',
  note: 'The tested model of Node’s loop. L is the one thread, going round. R is the readFile callback, T a timeout of 0, which counts as 1 ms, and I an immediate.',
  chapters: ['Set in a callback', 'From main, fast', 'From main, slower'],
  frames: [
    frame(
      0,
      'poll',
      0,
      0,
      ['read done'],
      'A file is being read. Nothing else is due, so the thread waits in poll.',
    ),
    frame(
      0,
      'poll',
      at(0, 0),
      1,
      ['timeout', 'immediate'],
      'The read is done and its callback runs, in poll. It sets a timeout of 0 and an immediate.',
      {
        question: 'Which of the two runs first?',
        options: ['The timeout', 'The immediate', 'It varies'],
        answer: 'The immediate',
        why: 'From poll, the next phase is check. Timers come only in the next round.',
      },
    ),
    frame(
      0,
      'check',
      at(0, 1),
      2,
      ['timeout'],
      'Check is next, so the immediate runs.',
    ),
    frame(
      0,
      'timers',
      at(0, 2),
      3,
      [],
      'The timeout has to wait for the next round. In an I/O callback, the order is always this one.',
    ),
    frame(
      1,
      'timers',
      0,
      0,
      ['timeout', 'immediate'],
      'Now both are set by the main program. The loop starts at once, and at 0 ms the timeout of 1 ms is not due.',
    ),
    frame(
      1,
      'check',
      at(1, 0),
      1,
      ['timeout'],
      'So the thread passes timers and reaches check: the immediate runs first.',
    ),
    frame(1, 'timers', at(1, 1), 2, [], 'The timeout follows a round later.'),
    frame(
      2,
      'timers',
      at(2, 0),
      0,
      ['timeout', 'immediate'],
      'The same program, but this start took 1 ms. The timeout is already due.',
      {
        question: 'And now, which runs first?',
        options: ['The timeout', 'The immediate'],
        answer: 'The timeout',
        why: 'Timers is the first phase, and the timeout is due when the thread arrives.',
      },
    ),
    frame(2, 'timers', at(2, 0), 1, ['immediate'], 'The timeout runs first.'),
    frame(
      2,
      'check',
      at(2, 1),
      2,
      [],
      'Then the immediate. A millisecond decided it, so never rely on this order.',
    ),
  ],
};

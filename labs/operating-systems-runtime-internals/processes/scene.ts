// The lesson's animated scene: the launcher's processes, from the events of
// the tested model. Chapters follow its three children.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { LAUNCHER, simulate, type Snapshot } from './process';

export const { events } = simulate(LAUNCHER);
const NAMES = ['P1', 'P2', 'P3', 'P4', 'P5'];
const INIT = 0;
const decks: Deck[] = [
  {
    id: 'alive',
    x: 0,
    y: 0,
    cols: NAMES.length + 1,
    label: 'Processes, by name',
    names: ['init', ...NAMES],
    tone: 'blue',
  },
  {
    id: 'zombies',
    x: 0,
    y: 3.4,
    cols: NAMES.length + 1,
    label: 'Zombies: exited, not reaped',
    names: ['', ...NAMES],
    tone: 'rose',
  },
];
const start: Snapshot[] = [
  { name: 'P1', parent: null, image: 'program', state: 'running' },
];

/** The scene after event number `index` of the model's run. */
function after(
  chapter: number,
  index: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const event = events[index];
  const rows = (event?.after ?? start).filter((p) => p.state !== 'reaped');
  const parentOf = (p: Snapshot) =>
    p.parent === 'init' ? 'init' : `process ${p.parent}`;
  const acting =
    event?.kind === 'fork' ? event.text.split(' ').at(-1) : event?.process;
  return {
    chapter,
    text,
    decks,
    blocks: [
      {
        id: 'init',
        deck: 'alive',
        col: INIT,
        label: 'i',
        tone: 'green',
      },
      ...rows.map((p): Block => ({
        id: `process ${p.name}`,
        deck: p.state === 'zombie' ? 'zombies' : 'alive',
        col: NAMES.indexOf(p.name) + 1,
        label: p.image === 'program' ? 'L' : 'srv',
        tone:
          p.state === 'zombie'
            ? 'rose'
            : p.image === 'program'
              ? 'blue'
              : 'amber',
        state: p.name === acting ? 'active' : undefined,
      })),
    ],
    // A living child's arrow starts at its parent.
    links: rows
      .filter((p) => p.parent !== null)
      .map((p) => ({
        id: `child ${p.name}`,
        from: parentOf(p),
        to: `process ${p.name}`,
      })),
    tags: rows
      .filter((p) => p.state === 'waiting')
      .map((p) => ({
        id: `wait ${p.name}`,
        deck: 'alive',
        col: NAMES.indexOf(p.name) + 1,
        label: 'wait',
      })),
    ask,
  };
}
const adopted = events.find((e) => e.kind === 'adopt')!.process;

export const scene: Scene = {
  title: 'Three children and an orphan',
  note: 'The tested model’s run of the launcher. L is a copy of the launcher, srv the serve program, i is init. An arrow points from parent to child.',
  chapters: ['fork, exec, wait', 'A failed exec', 'An orphan'],
  frames: [
    after(
      0,
      -1,
      'P1 runs the launcher. It has to start serve, but it can only copy itself.',
    ),
    after(
      0,
      0,
      'fork: P2 is a new process and a copy of P1, running the same program from the same point.',
    ),
    after(
      0,
      1,
      'P1 calls wait. It sleeps until its child has something to report.',
    ),
    after(
      0,
      2,
      'exec: P2 replaces its program with serve. It is still P2, still P1’s child.',
    ),
    after(
      0,
      3,
      'serve exits. Its memory goes, but P2 stays as a zombie: someone may still ask for its exit status.',
    ),
    after(
      0,
      4,
      'P1’s wait returns with that status, and P2 is finally gone. It has been reaped.',
    ),
    after(
      1,
      6,
      'The next child, P3, is to run a program that does not exist.',
      {
        question: 'exec will fail. What does P3 do then?',
        options: ['It is killed', 'It runs the line after exec'],
        answer: 'It runs the line after exec',
        why: 'Only a successful exec never returns. A failed one is an ordinary error.',
      },
    ),
    after(
      1,
      7,
      'exec returns −1. P3 is still a copy of the launcher, and goes on to the next line.',
    ),
    after(
      1,
      8,
      `${events[8]!.text.split(' and ')[0]}: the shell’s way to say “command not found”.`,
    ),
    after(1, 9, 'P1 reaps it and learns the status.'),
    after(2, 12, 'P1 forks P4, and P4 forks P5, a grandchild.', {
      question: 'P4 exits at once, before P5 does. Who will be P5’s parent?',
      options: ['P1', 'init', 'Nobody'],
      answer: adopted === 'P5' ? 'init' : 'P1',
      why: 'Orphans go to init, or to a nearer ancestor that has declared itself a subreaper.',
    }),
    after(
      2,
      14,
      'P4 is a zombie until P1 reaps it. P5 lost its parent, and init has adopted it.',
    ),
    after(2, 15, 'When P5 exits, init reaps it. That is part of init’s job.'),
    after(
      2,
      16,
      'P1 reaps P4. No child is left, and none of them is still a zombie.',
    ),
  ],
};

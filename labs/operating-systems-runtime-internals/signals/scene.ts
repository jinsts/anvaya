// The lesson's animated scene: the same stop, SIGTERM and then SIGKILL, sent
// to three processes. Where each signal ends up is the tested model's answer.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { STOP, deliver, type Outcome, type Process } from './signals';

const PROCESSES: Process[] = [
  { init: false, dispositions: {} },
  { init: true, dispositions: {} },
  { init: true, dispositions: { SIGTERM: 'exit' } },
];
export const RUNS = PROCESSES.map((p) => deliver(p, STOP));
const LABEL = { SIGTERM: 'TRM', SIGKILL: 'KIL' } as Record<string, string>;
const WHERE: Record<Outcome, string> = {
  dropped: 'dropped',
  ignored: 'dropped',
  handled: 'reached',
  exited: 'reached',
  killed: 'reached',
};
/** `sent` signals are on their way; the first `settled` have had their effect. */
function frame(
  chapter: number,
  sent: number,
  settled: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const init = PROCESSES[chapter]!.init;
  const { outcomes, status } = RUNS[chapter]!;
  const ended = settled > 0 && settled === outcomes.length;
  const decks: Deck[] = [
    {
      id: 'stop',
      x: 0,
      y: 0,
      cols: 2,
      label: 'The stop command',
      names: ['1st', '2nd'],
      tone: 'blue',
    },
    {
      id: 'dropped',
      x: 4.2,
      y: 0,
      cols: 2,
      label: 'Dropped by the kernel',
      tone: 'amber',
    },
    {
      id: 'reached',
      x: 0,
      y: 3.2,
      cols: 2,
      label: 'Takes effect',
      tone: 'rose',
    },
    {
      id: 'process',
      x: 4.2,
      y: 3.2,
      cols: 1,
      label: init ? 'PID 1' : 'A process',
      tone: 'violet',
    },
  ];
  const blocks: Block[] = STOP.map(({ signal }, i): Block => {
    const outcome = i < settled ? outcomes[i]?.outcome : undefined;
    return {
      id: signal,
      deck: outcome ? WHERE[outcome] : 'stop',
      col: i,
      label: LABEL[signal]!,
      tone: signal === 'SIGKILL' ? 'rose' : 'blue',
      state: i === sent - 1 ? 'active' : i >= sent ? 'muted' : undefined,
    };
  });
  blocks.push({
    id: 'the process',
    deck: 'process',
    col: 0,
    label: ended ? 'end' : init ? '1' : 'P',
    shape: ended ? 'cube' : 'pawn',
    tone: 'violet',
    state: ended ? 'muted' : undefined,
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      handler: PROCESSES[chapter]!.dispositions.SIGTERM ? 'yes' : 'none',
      process: ended ? 'ended' : 'running',
      status: ended ? status! : '–',
    },
  };
}

export const scene: Scene = {
  title: 'One stop, three endings',
  note: 'The tested model. TRM is SIGTERM; KIL is SIGKILL, which is sent only if the process still runs when the timeout is over.',
  chapters: [
    'An ordinary process',
    'PID 1, no handler',
    'PID 1, with a handler',
  ],
  frames: [
    frame(
      0,
      1,
      0,
      'A stop begins politely, with SIGTERM. This process has no handler for it.',
    ),
    frame(
      0,
      1,
      1,
      `So the default action applies: it dies at once, with status ${RUNS[0]!.status}. That is 128 plus 15.`,
    ),
    frame(
      1,
      1,
      0,
      'The same program in a container, where it is PID 1. Again no handler.',
      {
        question: 'SIGTERM is sent. What happens?',
        options: ['It dies, as before', 'Nothing', 'It cleans up'],
        answer: 'Nothing',
        why: 'The kernel gives PID 1 only the signals it has a handler for.',
      },
    ),
    frame(
      1,
      1,
      1,
      'The kernel drops the signal. The process keeps running and never learns that it should stop.',
    ),
    frame(
      1,
      2,
      1,
      'Everybody waits until the timeout is over. Then comes SIGKILL.',
    ),
    frame(
      1,
      2,
      2,
      `SIGKILL from outside always works. Status ${RUNS[1]!.status}, and the requests in flight are cut off.`,
    ),
    frame(2, 1, 0, 'Now PID 1 has a handler for SIGTERM.', {
      question: 'Will SIGKILL be needed?',
      options: ['Yes', 'No'],
      answer: 'No',
      why: 'With a handler, SIGTERM reaches PID 1, and the handler can end it.',
    }),
    frame(
      2,
      1,
      1,
      `The signal arrives, the server finishes its work and exits with ${RUNS[2]!.status}. No waiting, nothing lost.`,
    ),
  ],
};

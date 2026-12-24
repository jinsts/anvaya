// A second scene: five completions reported one by one, then coalesced. The
// times at which handlers run come from the tested model's delays.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { BURST, coalescedInterrupts, interruptEach } from './notification';

const BATCH = 3;
const TIMEOUT = 4;
export const runs = [
  interruptEach(BURST),
  coalescedInterrupts(BURST, BATCH, TIMEOUT),
];
const decks: Deck[] = [
  {
    id: 'waiting',
    x: 0,
    y: 0,
    cols: BURST.length,
    label: 'Device: finished, not reported',
    tone: 'amber',
  },
  {
    id: 'handled',
    x: 0,
    y: 3,
    cols: BURST.length,
    label: 'CPU: handled',
    tone: 'teal',
  },
];
const found = (run: number) => BURST.map((t, i) => t + runs[run]!.delays[i]!);

function frame(
  chapter: number,
  time: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const at = found(chapter);
  const entries = new Set(at.filter((t) => t <= time)).size;
  const waited = at
    .map((t, i) => Math.min(t, time) - BURST[i]!)
    .filter((_, i) => BURST[i]! <= time);
  return {
    chapter,
    text,
    decks,
    blocks: BURST.flatMap((ready, i): Block[] => {
      if (ready > time) return [];
      const done = at[i]! <= time;
      return [
        {
          id: `completion ${chapter} ${i}`,
          deck: done ? 'handled' : 'waiting',
          col: i,
          label: `t${ready}`,
          tone: done ? 'teal' : 'amber',
          state: at[i] === time ? 'active' : undefined,
        },
      ];
    }),
    stats: {
      time,
      'handler entries': entries,
      'longest wait': Math.max(0, ...waited),
    },
    ask,
  };
}
const last = Math.max(...found(1));

export const burstScene: Scene = {
  title: 'One interrupt or many',
  note: `Five completions, at times ${BURST[0]} to ${BURST.at(-1)}, in illustrative units. The coalescing device waits for ${BATCH} completions, or ${TIMEOUT} units after the oldest.`,
  chapters: ['One each', 'Coalesced'],
  frames: [
    frame(
      0,
      9,
      'The first request finishes at time 9. The device interrupts at once, and the CPU stops its work to handle it.',
    ),
    frame(0, 10, 'One unit later the next one finishes, and interrupts again.'),
    frame(
      0,
      13,
      `Five completions, ${runs[0]!.handlerEntries} handler entries. Nothing waited, but the CPU was interrupted every single time.`,
    ),
    frame(1, 9, 'Now the device holds back. The first completion waits.'),
    frame(1, 10, 'A second one joins it. Still no interrupt.'),
    frame(
      1,
      11,
      'The third fills the batch: one interrupt, and one handler takes all three.',
    ),
    frame(
      1,
      13,
      'Two more finish at 12 and 13. The batch is not full, and nothing else is coming.',
      {
        question: 'When will the CPU hear about them?',
        options: ['Never', `At time ${last}`, 'At time 13'],
        answer: `At time ${last}`,
        why: `The timer started with the older one, at 12, and allows ${TIMEOUT} units.`,
      },
    ),
    frame(
      1,
      last,
      `The timeout fires. ${runs[1]!.handlerEntries} handler entries instead of ${runs[0]!.handlerEntries}, paid for with a wait of up to ${Math.max(...runs[1]!.delays)} units.`,
    ),
  ],
};

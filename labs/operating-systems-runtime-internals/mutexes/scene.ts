// The lesson's animated scene: its eight lock and unlock calls, from the
// tested trace of the futex word, the holder and the sleepers.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, trace } from './mutex';

export const steps = trace(EXAMPLE);
const THREADS = [...new Set(EXAMPLE.map((e) => e.thread))];
const TONES = ['blue', 'violet', 'green'] as const;
const decks: Deck[] = [
  {
    id: 'outside',
    x: 0,
    y: 0,
    cols: 3,
    label: 'Not using the lock',
    tone: 'blue',
  },
  { id: 'holder', x: 4.6, y: 0, cols: 1, label: 'Holds it', tone: 'teal' },
  { id: 'word', x: 0.6, y: 2.9, cols: 1, label: 'Futex word', tone: 'amber' },
  {
    id: 'asleep',
    x: 3.2,
    y: 2.9,
    cols: 2,
    label: 'Asleep in the kernel',
    tone: 'rose',
  },
];
function frame(
  k: number,
  chapter: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const s = steps[k];
  const holder = s?.after.holder ?? null;
  const waiting = s?.after.waiting ?? [];
  const word = s?.after.word ?? 0;
  return {
    chapter,
    text,
    decks,
    blocks: [
      ...THREADS.map((name, i): Block => ({
        id: name,
        deck:
          holder === name
            ? 'holder'
            : waiting.includes(name)
              ? 'asleep'
              : 'outside',
        col:
          holder === name
            ? 0
            : Math.max(waiting.indexOf(name), 0) ||
              (waiting.includes(name) ? 0 : i),
        label: name,
        shape: 'pawn',
        tone: TONES[i]!,
        state: s?.event.thread === name ? 'active' : undefined,
      })),
      {
        id: 'word value',
        deck: 'word',
        col: 0,
        label: String(word),
        tone: word === 2 ? 'rose' : word === 1 ? 'amber' : 'green',
        state:
          k >= 0 && word !== (steps[k - 1]?.after.word ?? 0)
            ? 'active'
            : undefined,
      },
    ],
    stats: {
      call: s ? `${s.event.thread} ${s.event.op}s` : '–',
      path: s ? s.path.split(' ')[0]! : '–',
      'system calls': (s?.after.futexWaits ?? 0) + (s?.after.futexWakes ?? 0),
    },
    ask,
  };
}

export const scene: Scene = {
  title: 'When a lock needs the kernel',
  note: 'The tested model of a futex lock. 0 is free, 1 is held, 2 is held and someone may be asleep. A woken thread takes the lock at once here; real locks do not promise that.',
  chapters: ['No contention', 'B and C arrive', 'Hand over'],
  frames: [
    frame(-1, 0, 'A free lock is a number in ordinary memory: 0.'),
    frame(
      0,
      0,
      'A locks. One atomic instruction turns 0 into 1, and the kernel never hears of it.',
    ),
    frame(1, 0, 'A unlocks: back to 0, again in user space.'),
    frame(2, 0, 'A takes the lock again. This time it keeps it for a while.', {
      question: 'B wants the lock now. What does B do?',
      options: ['Enters the kernel to sleep', 'Fails with an error'],
      answer: 'Enters the kernel to sleep',
      why: 'Only the kernel can put a thread to sleep and wake it later.',
    }),
    frame(
      3,
      1,
      'B sets the word to 2, “someone may be asleep”, and calls futex wait. The first system call.',
    ),
    frame(4, 1, 'C finds the 2 and goes to sleep as well.'),
    frame(
      5,
      2,
      'A unlocks. The 2 tells it to wake a sleeper, so B wakes and takes the lock. The word stays 2.',
    ),
    frame(6, 2, 'B unlocks, and wakes C in the same way.', {
      question:
        'C unlocks next, and nobody is asleep. Does it still make a system call?',
      options: ['Yes', 'No'],
      answer: 'Yes',
      why: 'The word is 2. C cannot know that no one is left.',
    }),
    frame(
      7,
      2,
      `C calls wake for nobody. ${steps.at(-1)!.after.futexWaits} waits and ${steps.at(-1)!.after.futexWakes} wakes in all, every one because of contention.`,
    ),
  ],
};

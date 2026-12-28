// The lesson's scene: Reno's window against a path with room for few segments.
// The window is the tested model's; the path only takes or drops.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { Reno, type Congestion } from './model';

/** Segments that the slow link and its queue hold together. */
export const ROOM = 7;
export const INITIAL = 2;

/** Round after round: what is sent, and what does not fit is dropped. */
export function rounds(room: number, initial: number, count: number) {
  const sender = new Reno(initial);
  return Array.from({ length: count }, (): Congestion & { dropped: number } => {
    const now = sender.state;
    const dropped = Math.max(0, now.cwnd - room);
    if (dropped > 0) sender.loss();
    else sender.acked();
    return { ...now, dropped };
  });
}
const story = rounds(ROOM, INITIAL, 9);

const decks: Deck[] = [
  { id: 'sender', x: 0, y: 3.2, cols: 1, label: 'Sender', tone: 'blue' },
  {
    id: 'path',
    x: 0,
    y: 0,
    cols: ROOM,
    label: 'Room on the path: link and queue',
    tone: 'teal',
  },
  { id: 'dropped', x: 3.4, y: 3.2, cols: 2, label: 'Dropped', tone: 'rose' },
];

function frame(chapter: number, round: number, text: string, ask?: Ask): Frame {
  const { cwnd, ssthresh, dropped } = story[round]!;
  const before = story[round - 1]?.cwnd ?? 0;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      {
        id: 'window',
        deck: 'sender',
        col: 0,
        label: `window ${cwnd}`,
        shape: 'pawn',
        tone: 'blue',
      },
      ...Array.from({ length: cwnd }, (_, i) => ({
        id: `segment ${i}`,
        deck: i < ROOM ? 'path' : 'dropped',
        col: i < ROOM ? i : i - ROOM,
        label: String(i + 1),
        tone: i < ROOM ? ('teal' as const) : ('rose' as const),
        // More than in the round before.
        state: i >= before ? ('active' as const) : undefined,
      })),
    ],
    stats: {
      'round trip': round + 1,
      threshold: ssthresh ?? 'none',
      dropped,
    },
  };
}

export const scene: Scene = {
  title: 'Growing until something breaks',
  note: `The tested Reno model on an illustrative path that holds ${ROOM} segments. Each step is one round trip and shows all segments of it at once. The repeat of a dropped segment is left out.`,
  chapters: ['Slow start', 'One at a time', 'And again'],
  frames: [
    frame(
      0,
      0,
      'A new connection. Real ones start with about 10 segments; this one starts with 2, so that you can count.',
      {
        question: 'Both are acknowledged. How many leave in the next round?',
        options: ['3', '4', '7, all that fits'],
        answer: '4',
        why: 'In slow start, each acknowledged segment adds one to the window. The sender does not know what fits.',
      },
    ),
    frame(0, 1, 'Two acknowledged segments added two. The window has doubled.'),
    frame(
      0,
      2,
      'It doubles once more, to 8. The path has room for 7, so one segment is dropped.',
      {
        question: 'What does Reno do when duplicate ACKs reveal the loss?',
        options: [
          'Start again from 2',
          'Halve the window',
          'Send 7 from now on',
        ],
        answer: 'Halve the window',
        why: 'Most segments still get through. The sender sees that 8 was too much, not that 7 would fit.',
      },
    ),
    frame(
      1,
      3,
      'Half of 8 is 4. It is also the new threshold, so slow start is over.',
    ),
    frame(1, 4, 'Now a whole round trip adds only one segment.'),
    frame(1, 5, 'And one more. The sender feels its way instead of leaping.'),
    frame(
      1,
      6,
      'This is all the path can hold. But nothing was lost, so the sender goes on.',
    ),
    frame(
      2,
      7,
      'One too many again. To find the limit, the sender has to cross it.',
    ),
    frame(
      2,
      8,
      'Back to 4, and the climb starts over. Drawn as a line, the window is a sawtooth.',
    ),
  ],
};

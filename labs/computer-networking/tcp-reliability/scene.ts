// The lesson's scene: one segment of six is lost, first in the middle and then
// at the end. What each side holds at a moment follows from the segments and
// ACKs of the tested transfer.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { PATH, transfer } from './model';

const { segments, size } = PATH;
const all = Array.from({ length: segments }, (_, i) => i + 1);
const first = (n: number) => 1 + (n - 1) * size;

/** Both sides at a moment, in ms after the first segment left. */
export function moment(lose: number, time: number) {
  const wires = transfer({ ...PATH, lose: [lose] });
  const data = wires.filter((w) => w.kind === 'data');
  const there = wires.filter((w) => !w.lost && w.arrivesAt <= time);
  const acks = there.filter((w) => w.kind === 'ack');
  const answered = wires.filter((w) => w.kind === 'ack' && w.sentAt <= time);
  const confirmed = acks.at(-1)?.number ?? 1;
  return {
    sent: all.filter((n) =>
      data.some((w) => w.number === first(n) && w.sentAt <= time),
    ),
    held: all.filter((n) =>
      there.some((w) => w.kind === 'data' && w.number === first(n)),
    ),
    /** The next byte in the server's newest ACK, sent or on its way. */
    wants: answered.at(-1)?.number ?? null,
    confirmed,
    duplicates: acks.filter(
      (w) => w.why === 'duplicate' && w.number === confirmed,
    ).length,
    repeats: data.filter((w) => w.sentAt === time && w.why !== 'first'),
  };
}

const decks: Deck[] = [
  {
    id: 'client',
    x: 0,
    y: 0,
    cols: segments,
    label: 'Client: sent, not confirmed',
    tone: 'blue',
  },
  {
    id: 'server',
    x: 0,
    y: 3.4,
    cols: segments + 1,
    // Each cell is named after its first byte.
    names: [...all, segments + 1].map((n) => String(first(n))),
    label: 'Server: arrived',
    tone: 'teal',
  },
];

function frame(
  chapter: number,
  lose: number,
  time: number,
  text: string,
  ask?: Ask,
): Frame {
  const now = moment(lose, time);
  const again = now.repeats.map((w) => w.number);
  const kept: Block[] = now.sent
    .filter((n) => first(n) >= now.confirmed)
    .map((n) => ({
      id: `kept ${n}`,
      deck: 'client',
      col: n - 1,
      label: String(n),
      tone: n === lose ? 'rose' : 'blue',
      state: again.includes(first(n)) ? 'active' : undefined,
    }));
  const held: Block[] = now.held.map((n) => ({
    id: `held ${n}`,
    deck: 'server',
    col: n - 1,
    label: String(n),
    // Beyond the gap: kept, but not covered by an ACK.
    tone: first(n) < now.wants! ? 'teal' : 'amber',
  }));
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [...kept, ...held],
    tags:
      now.wants === null
        ? []
        : [
            {
              id: 'wants',
              deck: 'server',
              col: (now.wants - 1) / size,
              label: `ACK ${now.wants}`,
            },
          ],
    stats: { time: `${time} ms`, 'duplicate ACKs': now.duplicates },
  };
}

export const scene: Scene = {
  title: 'One segment of six is lost',
  note: `The tested model, on an illustrative path: a round trip of ${PATH.rtt} ms, a segment every ${PATH.spacing} ms and a timeout of ${PATH.rto} ms. The tag is the server’s newest ACK. Duplicates count once they reach the client.`,
  chapters: ['Lost in the middle', 'Sent again', 'Lost at the end'],
  frames: [
    frame(
      0,
      3,
      40,
      'The client has sent three segments, and the third is lost. The client keeps each one until it is confirmed.',
    ),
    frame(
      0,
      3,
      70,
      'Segments 1 and 2 have arrived. The server’s ACK names the next byte it needs, 2001.',
      {
        question: 'Segment 4 arrives next. What does the server’s ACK say?',
        options: ['3001', '2001 again', '4001'],
        answer: '2001 again',
        why: 'An ACK confirms everything before its number, and segment 3 is missing.',
      },
    ),
    frame(
      0,
      3,
      110,
      'The server keeps segment 4, past the gap, and repeats that it needs byte 2001.',
    ),
    frame(
      0,
      3,
      150,
      'Segments 5 and 6 bring two more duplicate ACKs. None of them has reached the client yet.',
    ),
    frame(
      1,
      3,
      180,
      'The client has now counted two duplicates. Segment 3 might only be late, so it does nothing.',
    ),
    frame(
      1,
      3,
      200,
      'With the third duplicate it stops waiting and sends segment 3 again: a fast retransmit.',
      {
        question: 'Segment 3 will fill the gap. Which byte does the ACK name?',
        options: ['3001', '6001'],
        answer: '6001',
        why: 'Segments 4 to 6 have been waiting behind the gap. One ACK confirms them all.',
      },
    ),
    frame(1, 3, 250, 'The gap is filled, and one ACK jumps to 6001.'),
    frame(
      1,
      3,
      300,
      'Everything is confirmed, one round trip after the repeat. The client can forget all six.',
    ),
    frame(
      2,
      6,
      130,
      'The same transfer, but now segment 6 is lost. Five segments have arrived, each with a new ACK.',
      {
        question: 'How many duplicate ACKs will tell the client about it?',
        options: ['None', 'One', 'Three'],
        answer: 'None',
        why: 'A duplicate ACK is caused by a segment that comes after the gap, and nothing comes after the last one.',
      },
    ),
    frame(
      2,
      6,
      180,
      'The last ACK is in. The server does not know that a sixth segment exists, so nobody complains.',
    ),
    frame(
      2,
      6,
      480,
      'Only the timer helps. After 300 ms of silence it runs out, and the client sends segment 6 again.',
    ),
    frame(
      2,
      6,
      580,
      'Confirmed at last, almost twice as late as after the loss in the middle.',
    ),
  ],
};

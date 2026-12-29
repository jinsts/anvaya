// The lesson's scene: the bytes a reader holds, read by read. Every state is
// what the tested reader holds and returns.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { FrameReader, HEADER, cut, frame as framed } from './model';

/** Short messages, so that all that is held fits into one row. */
export const MESSAGES = ['hi', 'yes', 'go'];
export const READS = [5, 5, 6];
const COLS = 10;
const bytes = (text: string) => new TextEncoder().encode(text);
const text = (message: Uint8Array) => new TextDecoder().decode(message);
const stream = Uint8Array.from(MESSAGES.flatMap((m) => [...framed(bytes(m))]));

export interface Moment {
  /** Bytes read so far, and how many of them are still held. */
  read: number;
  held: number;
  /** How many of them the last read brought. */
  fresh: number;
  messages: string[];
}

/** After each read, and then after each message the loop takes out. */
export function moments(): Moment[] {
  const reader = new FrameReader(100);
  const messages: string[] = [];
  const all: Moment[] = [{ read: 0, held: 0, fresh: 0, messages: [] }];
  let read = 0;
  for (const chunk of cut(stream, READS)) {
    let held = reader.held.length + chunk.length;
    read += chunk.length;
    const fresh = chunk.length;
    all.push({ read, held, fresh, messages: [...messages] });
    for (const message of reader.push(chunk)) {
      held -= HEADER + message.length;
      messages.push(text(message));
      all.push({ read, held, fresh: 0, messages: [...messages] });
    }
    if (held !== reader.held.length) throw new Error('Lost count');
  }
  return all;
}
const states = moments();

/** For each byte of the stream, whether it belongs to a length. */
const isLength = MESSAGES.flatMap((m) =>
  [...framed(bytes(m))].map((_, i) => i < HEADER),
);

const decks: Deck[] = [
  {
    id: 'messages',
    x: 0,
    y: 0,
    cols: 6,
    label: 'Messages for the program',
    tone: 'green',
    open: true,
  },
  {
    id: 'held',
    x: 0,
    y: 3,
    cols: COLS,
    label: 'Bytes the reader holds',
    tone: 'blue',
  },
];

function frame(chapter: number, moment: number, says: string, ask?: Ask) {
  const { read, held, fresh, messages } = states[moment]!;
  const first = read - held;
  const before = states[moment - 1]?.messages.length ?? 0;
  return {
    chapter,
    text: says,
    ask,
    decks,
    blocks: [
      ...messages.map((label, i) => ({
        id: `message ${i}`,
        deck: 'messages',
        col: i * 2.5,
        label,
        tone: 'green' as const,
        state: i >= before ? ('active' as const) : undefined,
      })),
      ...Array.from({ length: held }, (_, i) => {
        const at = first + i;
        const byte = stream[at]!;
        return {
          id: `byte ${at}`,
          deck: 'held',
          col: i,
          label: isLength[at] ? String(byte) : text(Uint8Array.of(byte)),
          tone: isLength[at] ? ('amber' as const) : ('teal' as const),
          state: i >= held - fresh ? ('active' as const) : undefined,
        };
      }),
    ],
    stats: { 'bytes read': read, held },
  } satisfies Frame;
}

export const scene: Scene = {
  title: 'Finding the messages again',
  note: `The tested reader. Amber bytes belong to a length of ${HEADER} bytes, teal ones to a message. The messages and the sizes of the reads are illustrative; the program cannot choose how much a read brings.`,
  chapters: ['Too few', 'Too many', 'A cut length'],
  frames: [
    frame(
      0,
      0,
      'Three framed messages are on their way as one stream of 19 bytes. The reader holds nothing yet.',
    ),
    frame(
      0,
      1,
      'The first read brings 5 bytes. The length says 2, but only 1 byte of that message is here, so the reader keeps all 5.',
    ),
    frame(1, 2, 'The second read brings 5 more, and “hi” is complete.', {
      question: 'What does the reader do after it takes out “hi”?',
      options: [
        'It waits for more bytes',
        'It looks at the rest again',
        'It throws the rest away',
      ],
      answer: 'It looks at the rest again',
      why: 'One read can complete several messages, and perhaps no other read will come.',
    }),
    frame(
      1,
      3,
      'It takes out 6 bytes: the length and “hi”. The loop looks at the rest. It is a length of 3, and nothing of that message.',
    ),
    frame(
      2,
      4,
      'The third read brings 6 bytes. Three complete the message, and three are the start of the next length.',
      {
        question: 'Can the reader tell how long the next message is?',
        options: ['Yes, 0 bytes', 'No, not yet'],
        answer: 'No, not yet',
        why: 'Three bytes of a length are not a length. The one that says 2 is still missing.',
      },
    ),
    frame(
      2,
      5,
      '“yes” is taken out, and the reader keeps the cut length. A length is cut like any other data.',
    ),
    frame(2, 6, 'The last read brings the missing byte and the whole message.'),
    frame(
      2,
      7,
      'All three messages are out and nothing is left over, although no read held exactly one message.',
    ),
  ],
};

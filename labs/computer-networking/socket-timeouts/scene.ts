// The lesson's scene: a server that refuses an upload closes at once, and then
// in stages. Every result and packet comes from running the calls through the
// tested model.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { solve, type Name } from './model';

/** The recorded script "unread data". */
export const AT_ONCE = [
  'client write 100',
  'server write 9',
  'server close',
  'client write 100',
  'client read',
  'client read',
];
/** The same upload, with a server that closes in stages. */
export const IN_STAGES = [
  'client write 100',
  'server write 9',
  'server shutdown',
  'client write 100',
  'server read',
  'client read',
  'client read',
  'client close',
  'server read',
  'server close',
];

const COLS = 3;
const decks: Deck[] = [
  {
    id: 'client',
    x: 0,
    y: 0,
    cols: COLS,
    label: 'Client: not read yet',
    tone: 'blue',
  },
  {
    id: 'server',
    x: 4.6,
    y: 0,
    cols: COLS,
    label: 'Server: not read yet',
    tone: 'teal',
  },
  { id: 'wire', x: 2.3, y: 3.4, cols: COLS, label: 'Sent by this call' },
];

const TONES = { bytes: 'amber', FIN: 'violet', RST: 'rose' } as const;

/** Data that has arrived and was not read, by the end that holds it. */
export function unread(calls: string[]): Record<Name, string[]> {
  const { results } = solve(calls);
  const held: Record<Name, string[]> = { client: [], server: [] };
  const closed = new Set<Name>();
  calls.forEach((call, i) => {
    const [name, action, size] = call.split(' ') as [Name, string, string];
    const other = name === 'client' ? 'server' : 'client';
    if (action === 'write' && typeof results[i] === 'number') {
      if (!closed.has(other)) held[other].push(size);
    } else if (action === 'read') held[name] = [];
    else if (action === 'close') {
      closed.add(name);
      held[name] = [];
    }
  });
  return held;
}

function frame(
  chapter: number,
  script: string[],
  count: number,
  text: string,
  ask?: Ask,
): Frame {
  const calls = script.slice(0, count);
  const { results, packets } = solve(calls);
  const sent = packets.slice(solve(calls.slice(0, -1)).packets.length);
  const held = unread(calls);
  const run = script === AT_ONCE ? 'a' : 'b';
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...(['client', 'server'] as const).flatMap((end) =>
        held[end].map((size, col): Block => ({
          id: `${run} ${end} ${col}`,
          deck: end,
          col,
          label: size,
          tone: 'amber',
        })),
      ),
      ...sent.map((packet, i): Block => {
        const [from, what, unit] = packet.split(' ');
        const kind = (unit ?? what) as keyof typeof TONES;
        return {
          id: `${run} packet ${packets.length - sent.length + i}`,
          deck: 'wire',
          // Drawn at the end that sent it.
          col: from === 'client' ? 0 : COLS - 1,
          label: what!,
          tone: TONES[kind],
          state: 'active',
        };
      }),
    ],
    stats: {
      call: calls.at(-1)!,
      gets: results.at(-1)!,
    },
  };
}

export const scene: Scene = {
  title: 'How to say no to an upload',
  note: 'The tested model. The calls of the first two chapters match a recorded run; the third is the same upload with a careful server. The numbers are bytes, and all that is sent arrives before the next call.',
  chapters: ['Closing at once', 'What the client sees', 'Closing in stages'],
  frames: [
    frame(
      0,
      AT_ONCE,
      1,
      'The client sends the first 100 bytes of a large upload. They wait in the server’s receive buffer.',
    ),
    frame(
      0,
      AT_ONCE,
      2,
      'The server sees that the file is too large. It sends its answer of 9 bytes without reading the rest.',
      {
        question: 'Now it calls close. What does its kernel send?',
        options: ['A FIN', 'A RST', 'Nothing'],
        answer: 'A RST',
        why: 'Bytes of the client are unread and now lost. A FIN would hide that.',
      },
    ),
    frame(
      0,
      AT_ONCE,
      3,
      'A RST goes out, and the unread bytes are thrown away. The answer is already at the client, but not read.',
    ),
    frame(
      1,
      AT_ONCE,
      4,
      'The client is still sending. Its next write fails with ECONNRESET, and most programs stop here.',
    ),
    frame(
      1,
      AT_ONCE,
      5,
      'A client that reads after the error finds the answer on Linux. But few programs try, and other systems may discard it.',
    ),
    frame(
      2,
      IN_STAGES,
      2,
      'The same upload again. The server has sent its answer, and the upload is unread as before.',
    ),
    frame(
      2,
      IN_STAGES,
      3,
      'This time it only shuts down its own direction. A FIN says that the answer is complete.',
      {
        question: 'The client writes again. What does it get?',
        options: ['ECONNRESET', 'EPIPE', 'Success'],
        answer: 'Success',
        why: 'Only the server’s direction has ended. The server can still receive.',
      },
    ),
    frame(
      2,
      IN_STAGES,
      4,
      'The write succeeds, and nothing disturbs the client before it reads.',
    ),
    frame(
      2,
      IN_STAGES,
      5,
      'The server reads what comes and throws it away, up to a limit, so that its buffer is empty.',
    ),
    frame(2, IN_STAGES, 6, 'The client reads the answer: too large.'),
    frame(
      2,
      IN_STAGES,
      8,
      'It sees the end of the answer and closes. Its FIN tells the server that no more will come.',
    ),
    frame(
      2,
      IN_STAGES,
      10,
      'The server reads the end and closes too. Nothing is unread, so there is no RST.',
    ),
  ],
};

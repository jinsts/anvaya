// The lesson's scene: a first visit, message by message, and what the client
// knows after each. The order and the keys are the tested model's.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { FULL, keysFor } from './example';
import { parse } from './model';

/** The first visit, and the request that leaves with the client's Finished. */
export const VISIT = [...FULL, 'client data'];

/** What a message of the server adds to what the client knows. */
const LEARNS: Record<string, string> = {
  'server ServerHello': 'secret',
  'server Certificate': 'its key',
  'server CertificateVerify': 'its owner',
  'server Finished': 'unchanged',
};
const APART = 2.7;

const decks: Deck[] = [
  { id: 'client', x: 0, y: 0, cols: 1, label: 'Client', tone: 'blue' },
  { id: 'wire', x: 2.7, y: 0, cols: 3, label: 'On the way' },
  { id: 'server', x: 7.4, y: 0, cols: 1, label: 'Server', tone: 'teal' },
  {
    id: 'knows',
    x: 0,
    y: 3.6,
    cols: 1 + 3 * APART,
    label: 'What the client knows',
    tone: 'green',
    open: true,
  },
];

function frame(chapter: number, at: number, text: string, ask?: Ask): Frame {
  const { from, type } = parse(VISIT[at]!);
  const keys = keysFor(VISIT[at]!);
  // After Finished, data uses keys of its own, not those for early data.
  const own = type === 'data' ? 'data' : keys;
  const learned = VISIT.slice(0, at + 1).flatMap((m) => LEARNS[m] ?? []);
  const end = (id: 'client' | 'server', label: string): Block => ({
    id: `${id} pawn`,
    deck: id,
    col: 0,
    label,
    shape: 'pawn',
    tone: id === 'client' ? 'blue' : 'teal',
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      end('client', 'C'),
      end('server', 'S'),
      {
        id: `message ${at}`,
        deck: 'wire',
        col: from === 'client' ? 0 : 2,
        label: type === 'data' ? 'request' : type,
        tone: own === 'none' ? 'amber' : 'violet',
        state: 'active',
      },
      ...learned.map((label, i): Block => ({
        id: `knows ${i}`,
        deck: 'knows',
        col: i * APART,
        label,
        tone: 'green',
        state:
          i === learned.length - 1 && LEARNS[VISIT[at]!] ? 'active' : undefined,
      })),
    ],
    stats: {
      keys: own,
      'a listener sees': own === 'none' ? 'all' : 'its length',
    },
  };
}

export const scene: Scene = {
  title: 'One round trip',
  note: 'The messages, their order and their keys come from the tested model and match a recorded handshake with OpenSSL. A message is drawn at the end that sends it. The server’s five leave together.',
  chapters: ['A guess', 'Who is there?', 'The request'],
  frames: [
    frame(
      0,
      0,
      'The client sends its key share and the name of the server. It has no keys yet, so everybody can read this.',
    ),
    frame(
      0,
      1,
      'The server answers with its own key share. Now both can compute the same secret, and nobody else can.',
      {
        question: 'Does the client know that it is talking to the shop?',
        options: ['Yes', 'No'],
        answer: 'No',
        why: 'Anybody can make a key pair. The secret is shared with whoever sent this share.',
      },
    ),
    frame(
      1,
      2,
      'The next message is already encrypted. It carries settings that the server has chosen.',
    ),
    frame(
      1,
      3,
      'The certificate says which key belongs to the shop. It is public, so it does not say who has sent it.',
    ),
    frame(
      1,
      4,
      'A signature over all messages so far. Only the owner of the shop’s private key can make it.',
    ),
    frame(
      1,
      5,
      'A check value over everything before it. It fits, so no message was changed on the way.',
      {
        question: 'How many round trips has the client waited so far?',
        options: ['One', 'Two', 'Five'],
        answer: 'One',
        why: 'The five messages of the server left together, in answer to the first one.',
      },
    ),
    frame(
      2,
      6,
      'The client sends a check value too, so that the server knows the same.',
    ),
    frame(
      2,
      7,
      'The request need not wait for an answer to that. It leaves directly behind it, with new keys for data.',
    ),
  ],
};

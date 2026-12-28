// The lesson's scene: the end of a quiet connection, seen from both sides. Every
// packet and its times come from the tested crossing.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { crossing, type Packet } from './crossing';
import { LONGER, SHORTER } from './example';
import type { Pool } from './model';

const COLS = 7;
const AT = 4980;
export const LATE = crossing(LONGER, AT);
export const SAFE = crossing(SHORTER, AT);

/** What both sides think of the connection. */
function sides(pool: Pool, packets: Packet[], now: number) {
  const fin = packets.find((p) => p.name === 'FIN');
  const reset = packets.find((p) => p.name === 'RST');
  const syn = packets.find((p) => p.name === 'SYN');
  const side = (who: Packet['from']) => {
    if (reset && who === 'client' && now >= reset.arrives) return 'reset';
    if (syn && now >= syn.leaves + (who === 'client' ? 0 : pool.trip))
      return 'a new connection';
    if (!fin) return 'open';
    const knows = fin.from === who ? fin.leaves : fin.arrives;
    return now >= knows ? 'closed' : 'open';
  };
  return { client: side('client'), server: side('server') };
}

function frame(chapter: number, now: number, text: string, ask?: Ask): Frame {
  const [pool, packets] = chapter < 2 ? [LONGER, LATE] : [SHORTER, SAFE];
  const { client, server } = sides(pool, packets, now);
  const deck = (id: string, y: number, label: string): Deck => ({
    id,
    x: 0,
    y,
    cols: COLS,
    label,
  });
  const block = (packet: Packet): Block => {
    const share = (now - packet.leaves) / (packet.arrives - packet.leaves);
    const way = Math.round(Math.min(1, share) * (COLS - 1));
    const arrived = now >= packet.arrives;
    return {
      id: packet.name,
      deck: arrived
        ? packet.from === 'client'
          ? 'server'
          : 'client'
        : `to-${packet.from === 'client' ? 'server' : 'client'}`,
      col: arrived ? 3 : packet.from === 'client' ? way : COLS - 1 - way,
      label: packet.name,
      tone:
        packet.name === 'RST'
          ? 'rose'
          : packet.name === 'FIN'
            ? 'amber'
            : 'blue',
      state: 'active',
    };
  };
  return {
    chapter,
    text,
    ask,
    decks: [
      deck('client', 0, `Client: ${client}`),
      deck('to-server', 2.7, 'On the way to the server'),
      deck('to-client', 5.4, 'On the way to the client'),
      deck('server', 8.1, `Server: ${server}`),
    ],
    blocks: packets
      // What the server sends back is seen from the following moment on.
      .filter(
        (p) =>
          now <= p.arrives &&
          (p.leaves < now || (p.leaves === now && p.from === 'client')),
      )
      .map(block),
    stats: { Quiet: `${now} ms` },
  };
}

export const scene: Scene = {
  title: 'Two that cross on the way',
  note: 'The tested model, with 40 ms for each way. The clock starts when the last answer reaches the client. The ACKs and the answer to a FIN are left out.',
  chapters: ['Quiet', 'They cross', 'The client goes first'],
  frames: [
    frame(
      0,
      0,
      'An answer has arrived. The client puts the connection back into its pool, and the server starts to count.',
    ),
    frame(
      0,
      4950,
      'Nobody has needed it for almost 5 seconds. Both sides still think that it is open, and both are right.',
      {
        question: 'The server closes at 4960 ms. When does the client know?',
        options: ['At once', 'At 5000 ms'],
        answer: 'At 5000 ms',
        why: 'The FIN needs 40 ms like any other packet. Until then, the client believes that the connection is open.',
      },
    ),
    frame(
      1,
      4970,
      'The server has closed. Its FIN is on the way, and the client does not know yet.',
    ),
    frame(
      1,
      4980,
      'A request comes. There is an open connection in the pool, so the client uses it. This is no mistake.',
    ),
    frame(
      1,
      5000,
      'They have passed each other. The FIN is here, and the request is half way.',
    ),
    frame(
      1,
      5020,
      'The request arrives at a connection that the server has closed.',
      {
        question: 'What does the server do with it?',
        options: ['It answers', 'It sends a reset'],
        answer: 'It sends a reset',
        why: 'The program has let go of the connection, so nobody can read the request. The kernel says so with an RST.',
      },
    ),
    frame(
      1,
      5060,
      'The client sees ECONNRESET. Both sides have done everything right, and the request is lost.',
    ),
    frame(
      2,
      4010,
      'Now the client keeps connections for only 4 seconds. This time, it is the client that says goodbye.',
    ),
    frame(
      2,
      4980,
      'The request comes at the same time as before. The pool is empty, so the client opens a new connection.',
    ),
    frame(
      2,
      SAFE.find((p) => p.name === 'request')!.arrives,
      'It costs one more round trip, and the request arrives on a connection that is certainly open.',
    ),
  ],
};

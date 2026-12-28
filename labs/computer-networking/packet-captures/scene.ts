// The lesson's scene: what two captures of the same moment show, and what only
// one of them cannot. The packets come from the tested model of both ends.
import type { Ask, Block, Frame, Scene } from '../../../src/lib/scene';
import { bothEnds, type Kind, type Seen } from './ends';

const COLS = 7;
/** A column for each moment: order, answer, order again, answer. */
const column = ({ kind, attempt }: Seen) =>
  1 + attempt * 2 + (kind === 'answer' ? 1 : 0);

function frame(
  chapter: number,
  lost: Kind,
  /** How many packets of each capture are shown; null if we have none. */
  shown: { client: number; server: number | null },
  text: string,
  ask?: Ask,
  fresh = 0,
): Frame {
  const seen = bothEnds(lost);
  const blocks = (['client', 'server'] as const).flatMap((end) =>
    seen[end].slice(0, shown[end] ?? 0).map((packet, i): Block => ({
      id: `${chapter}-${end}-${packet.kind}-${packet.attempt}`,
      deck: end,
      col: column(packet),
      label: packet.kind === 'order' ? 'ord' : 'ans',
      tone: packet.kind === 'order' ? 'blue' : 'teal',
      state: i >= shown[end]! - fresh ? 'active' : undefined,
    })),
  );
  const count = (n: number | null) =>
    n === null ? 'no capture' : `${n} packet${n === 1 ? '' : 's'}`;
  return {
    chapter,
    text,
    ask,
    decks: [
      { id: 'client', x: 0, y: 0, cols: COLS, label: 'Capture at the client' },
      {
        id: 'server',
        x: 0,
        y: 3.2,
        cols: COLS,
        label: 'Capture at the server',
      },
    ],
    blocks,
    stats: { Client: count(shown.client), Server: count(shown.server) },
  };
}
const all = (lost: Kind) => ({
  client: bothEnds(lost).client.length,
  server: bothEnds(lost).server.length,
});

export const scene: Scene = {
  title: 'Two captures of one moment',
  note: 'A tested model of an order (ord) and its answer (ans). Time runs along the platforms. Some answers carry a hint that data came twice; it is left out here.',
  chapters: ['One capture', 'An order is lost', 'An answer is lost'],
  frames: [
    frame(
      0,
      'order',
      { client: 1, server: null },
      'A client sends an order. We capture at its network card, and see it leave.',
      undefined,
      1,
    ),
    frame(
      0,
      'order',
      { client: 2, server: null },
      'No answer comes. After a moment, TCP sends the same bytes again.',
      {
        question: 'Which packet was lost?',
        options: ['The order', 'The answer', 'We cannot tell'],
        answer: 'We cannot tell',
        why: 'The capture shows what passed at this place. An order that got lost and an answer that got lost look the same from here.',
      },
      1,
    ),
    frame(
      0,
      'order',
      { client: 3, server: null },
      'The second try is answered. The program has noticed nothing, except that it took longer.',
      undefined,
      1,
    ),
    frame(
      1,
      'order',
      all('order'),
      'Somebody also captured at the server. The first order is not there, so it was lost on the way.',
    ),
    frame(
      2,
      'answer',
      { client: all('answer').client, server: null },
      'Another order, on another connection. The capture at the client looks exactly the same as before.',
      {
        question:
          'This time, the first answer was lost. How often is the order in the capture at the server?',
        options: ['Once', 'Twice'],
        answer: 'Twice',
        why: 'The first order did arrive. The client could not know that, and sent it again.',
      },
    ),
    frame(
      2,
      'answer',
      all('answer'),
      'Both orders arrived, and both were answered. The first answer is missing at the client, so it was lost on the way back.',
    ),
  ],
};

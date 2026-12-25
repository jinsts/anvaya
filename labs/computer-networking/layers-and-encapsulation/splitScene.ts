// The lesson's second scene: a reply cut to fit the MTU, then the same reply
// through a tunnel that adds a header. Every size comes from the model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  ETHERNET,
  HEADERS,
  IPV4,
  MTU,
  TCP,
  room,
  split,
  type Header,
} from './encapsulation';

export const REPLY = 4300;
export const TUNNEL: readonly Header[] = [ETHERNET, IPV4, IPV4, TCP];
export const plain = split(REPLY, MTU, HEADERS);
export const tunnel = split(REPLY, MTU, TUNNEL);
const LETTERS = ['A', 'B', 'C', 'D'];
const n = (value: number) => value.toLocaleString('en-US');
const SHORT: Record<string, { label: string; tone: Block['tone'] }> = {
  Ethernet: { label: 'Eth', tone: 'rose' },
  IPv4: { label: 'IP', tone: 'violet' },
  TCP: { label: 'TCP', tone: 'teal' },
};

function frame(
  chapter: number,
  run: typeof plain,
  headers: readonly Header[],
  sent: number,
  text: string,
  look: { lit?: 'new' | 'outer'; ask?: Frame['ask'] } = {},
): Frame {
  const count = run.segments.length;
  const decks: Deck[] = [
    {
      id: 'reply',
      x: 1,
      y: 0,
      cols: count,
      label: 'Reply',
      tone: 'green',
    },
    ...Array.from({ length: Math.max(sent, 1) }, (_, i): Deck => ({
      id: `packet ${i + 1}`,
      x: 0,
      y: 2.9 + 1.6 * i,
      cols: headers.length + 1,
      label: i === Math.max(sent, 1) - 1 ? `Packet ${i + 1}` : undefined,
      tone: 'blue',
    })),
  ];
  const run_ = chapter === 0 ? 'plain' : 'tunnel';
  const blocks: Block[] = run.segments.flatMap((_, i): Block[] => {
    const onLink = i < sent;
    const fresh = look.lit === 'new' && i === sent - 1;
    const data: Block = {
      id: `${run_} data ${i}`,
      deck: onLink ? `packet ${i + 1}` : 'reply',
      col: onLink ? headers.length : i,
      label: LETTERS[i]!,
      tone: 'green',
      state: fresh ? 'active' : undefined,
    };
    if (!onLink) return [data];
    return [
      ...headers.map((h, col): Block => ({
        id: `${run_} header ${i} ${col}`,
        deck: `packet ${i + 1}`,
        col,
        label: SHORT[h.name]!.label,
        tone: SHORT[h.name]!.tone,
        state:
          fresh || (look.lit === 'outer' && col === 1) ? 'active' : undefined,
      })),
      data,
    ];
  });
  return {
    chapter,
    text,
    decks,
    blocks,
    stats: {
      room: room(MTU, headers),
      delivered: run.segments.slice(0, sent).reduce((a, b) => a + b, 0),
      headers: sent * headers.reduce((sum, header) => sum + header.bytes, 0),
    },
    ask: look.ask,
  };
}

const [a, b, c] = plain.segments as [number, number, number];
const last = tunnel.segments.at(-1)!;
export const scene: Scene = {
  title: `${n(REPLY)} bytes through a ${n(MTU)}-byte limit`,
  note: 'The tested model. The three packets of the first part match a recording. The tunnel puts one IPv4 packet inside another. Counts are in bytes; cubes are not to scale.',
  chapters: ['Cut to fit', 'Add a tunnel'],
  frames: [
    frame(
      0,
      plain,
      HEADERS,
      0,
      `The reply is ${n(REPLY)} bytes. A packet on this link holds ${n(MTU)}, and that includes the IP and TCP headers.`,
      {
        ask: {
          question: 'How much of the reply fits in the first packet?',
          options: [n(MTU), n(room(MTU, HEADERS)), n(MTU - 66)],
          answer: n(room(MTU, HEADERS)),
          why: `IP takes ${IPV4.bytes} and TCP ${TCP.bytes}. The Ethernet header is outside the limit.`,
        },
      },
    ),
    frame(
      0,
      plain,
      HEADERS,
      1,
      `Piece A: ${n(a)} bytes. TCP cuts it to size, so nothing below has to.`,
      { lit: 'new' },
    ),
    frame(
      0,
      plain,
      HEADERS,
      2,
      `Piece B is as large, and carries a full set of headers of its own.`,
      { lit: 'new' },
    ),
    frame(
      0,
      plain,
      HEADERS,
      3,
      `Piece C is the remaining ${n(c)}. In all, ${n(plain.linkBytes)} bytes cross the link to deliver ${n(a + b + c)}.`,
      { lit: 'new' },
    ),
    frame(
      1,
      tunnel,
      TUNNEL,
      0,
      'Now the client is behind a tunnel, which wraps each packet in a second IP header. The link’s limit stays the same.',
      {
        ask: {
          question: `The extra header is ${IPV4.bytes} bytes. How many packets does the reply need now?`,
          options: ['Still 3', '4', '6'],
          answer: String(tunnel.segments.length),
          why: `Three packets hold 3 × ${n(room(MTU, TUNNEL))} = ${n(3 * room(MTU, TUNNEL))} bytes, a little less than the reply.`,
        },
      },
    ),
    frame(
      1,
      tunnel,
      TUNNEL,
      3,
      `Each packet gives up ${IPV4.bytes} bytes to the outer header, so three of them fall ${last} bytes short.`,
      { lit: 'outer' },
    ),
    frame(
      1,
      tunnel,
      TUNNEL,
      4,
      `A fourth packet carries the last ${last} bytes, behind ${TUNNEL.reduce((sum, h) => sum + h.bytes, 0)} bytes of headers.`,
      { lit: 'new' },
    ),
  ],
};

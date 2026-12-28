// The lesson's second scene: a packet that is too big for a tunnel, how the
// sender learns the limit, and what happens when it is never told. Sizes come
// from the tested model; the tunnel's 80 bytes are the lesson's example.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  ETHERNET_MTU,
  LESSON_HEADERS,
  TUNNEL_HEADERS,
  encapsulate,
} from './model';

export const WRITE = 3000;
export const SMALL = 100;
export const INNER_MTU = ETHERNET_MTU - TUNNEL_HEADERS;
export const before = encapsulate(WRITE, ETHERNET_MTU, LESSON_HEADERS);
export const after = encapsulate(WRITE, INNER_MTU, LESSON_HEADERS);
export const small = encapsulate(SMALL, ETHERNET_MTU, LESSON_HEADERS);
const n = (value: number) => value.toLocaleString('en-US');

const decks: Deck[] = [
  { id: 'client', x: 0, y: 0, cols: 4, label: 'Client', tone: 'blue' },
  { id: 'tunnel', x: 0.8, y: 2.9, cols: 4, label: 'Tunnel', tone: 'amber' },
  { id: 'server', x: 1.6, y: 5.8, cols: 4, label: 'Server', tone: 'blue' },
];

/** One packet on a deck: the tunnel's header if it has one, IP, TCP, data. */
function packet(
  id: string,
  deck: string,
  data: string,
  look: { wrapped?: boolean; state?: Block['state'] } = {},
): Block[] {
  const { wrapped, state } = look;
  return [
    ...(wrapped
      ? [
          {
            id: `${id} tunnel`,
            deck,
            col: 0,
            label: 'Tun',
            tone: 'amber' as const,
            state: 'active' as const,
          },
        ]
      : []),
    { id: `${id} ip`, deck, col: 1, label: 'IP', tone: 'violet', state },
    { id: `${id} tcp`, deck, col: 2, label: 'TCP', tone: 'teal', state },
    { id: `${id} data`, deck, col: 3, label: data, tone: 'green', state },
  ];
}
const message = (deck: string, col: number, state?: Block['state']): Block => ({
  id: 'too big',
  deck,
  col,
  label: `limit ${n(INNER_MTU)}`,
  tone: 'rose',
  state,
});

function frame(
  chapter: number,
  text: string,
  blocks: Block[],
  size: number | null,
  delivered: number,
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    decks,
    blocks,
    stats: { packet: size === null ? '–' : n(size), delivered: n(delivered) },
    ask,
  };
}

const full = before.segments[0]!;
const fits = after.segments[0]!;
const tiny = small.segments[0]!;

export const scene: Scene = {
  title: 'Too big for the tunnel',
  note: `The tested model, with a tunnel that adds ${TUNNEL_HEADERS} bytes. Sizes are IP packets, in bytes. Ethernet headers are left out, since the limit does not count them. Some senders also probe for smaller sizes by themselves; this one does not.`,
  chapters: ['Refused', 'Learn the limit', 'Never told'],
  frames: [
    frame(
      0,
      `The client sends the first packet of its ${n(WRITE)}-byte write: ${n(full.packet)} bytes, the most its own link allows.`,
      packet('full', 'client', 'A', { state: 'active' }),
      full.packet,
      0,
    ),
    frame(
      0,
      `It reaches the tunnel, which must add ${TUNNEL_HEADERS} bytes. The link behind it also allows ${n(ETHERNET_MTU)}.`,
      packet('full', 'tunnel', 'A'),
      full.packet,
      0,
      {
        question: 'The packet is marked “don’t fragment”. What happens to it?',
        options: ['It is cut in two', 'It is dropped', 'It is sent anyway'],
        answer: 'It is dropped',
        why: `With the tunnel’s headers it would be ${n(full.packet + TUNNEL_HEADERS)} bytes, and the mark forbids cutting it.`,
      },
    ),
    frame(
      0,
      `The tunnel drops the packet and writes to the client: too big, ${n(INNER_MTU)} bytes at most.`,
      [message('tunnel', 2, 'active')],
      null,
      0,
    ),
    frame(
      1,
      'The message arrives. The client notes the smaller limit for this destination.',
      [message('client', 2, 'active')],
      null,
      0,
    ),
    frame(
      1,
      `It cuts the write again. ${n(INNER_MTU)} less the IP and TCP headers leaves ${n(fits.payload)} bytes of data.`,
      packet('fits', 'client', 'A', { state: 'active' }),
      fits.packet,
      0,
    ),
    frame(
      1,
      `Now the tunnel’s headers fit: ${n(fits.packet)} + ${TUNNEL_HEADERS} is exactly ${n(fits.packet + TUNNEL_HEADERS)}.`,
      packet('fits', 'tunnel', 'A', { wrapped: true }),
      fits.packet + TUNNEL_HEADERS,
      0,
    ),
    frame(
      1,
      `The write arrives in ${after.segments.length} packets: ${after.segments.map((s) => n(s.payload)).join(' + ')} = ${n(WRITE)} bytes.`,
      after.segments.map((_, i) => ({
        id: i === 0 ? 'fits data' : `piece ${i}`,
        deck: 'server',
        col: i,
        label: 'ABC'[i]!,
        tone: 'green' as const,
        state: 'active' as const,
      })),
      null,
      WRITE,
    ),
    frame(
      2,
      'Now suppose a firewall on the way back discards that message.',
      [message('tunnel', 2, 'muted')],
      null,
      0,
      {
        question: 'What does the client send next?',
        options: ['A smaller packet', 'The same packet again'],
        answer: 'The same packet again',
        why: 'All it knows is that no acknowledgement came, and that looks like ordinary loss.',
      },
    ),
    frame(
      2,
      `It sends the same ${n(full.packet)} bytes again, and the tunnel drops them again. The transfer hangs.`,
      packet('again', 'tunnel', 'A', { state: 'muted' }),
      full.packet,
      0,
    ),
    frame(
      2,
      `A ${SMALL}-byte request still gets through, so the connection looks healthy. Only full packets vanish.`,
      packet('small', 'server', 'GET', { state: 'active' }),
      tiny.packet,
      SMALL,
    ),
  ],
};

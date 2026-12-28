// The lesson's scene: a phone leaves the Wi-Fi with two downloads. What the
// server finds, and where it answers, comes from the tested Server.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { Server } from './path';

const ID = 7;
export const server = new Server();
server.open('Wi-Fi', ID);

const decks: Deck[] = [
  { id: 'phone', x: 0, y: 0, cols: 1, label: 'Phone', tone: 'blue' },
  { id: 'way', x: 3.2, y: 0, cols: 6, label: 'On the way', open: true },
  {
    id: 'tcp',
    x: 0,
    y: 4,
    cols: 4,
    label: 'TCP: by address',
    tone: 'amber',
    open: true,
  },
  {
    id: 'quic',
    x: 5.4,
    y: 4,
    cols: 4,
    label: 'QUIC: by ID',
    tone: 'teal',
    open: true,
  },
];

type Way = Pick<Block, 'id' | 'label' | 'tone' | 'col'>;
function frame(
  chapter: number,
  phone: 'Wi-Fi' | 'mobile',
  text: string,
  found: string,
  way?: Way,
  ask?: Ask,
): Frame {
  const hit = (kind: string) =>
    found === 'yes' && way?.id.startsWith(kind)
      ? ('active' as const)
      : undefined;
  return {
    chapter,
    text,
    ask,
    decks: decks.map((deck) =>
      deck.id === 'phone' ? { ...deck, label: `Phone: ${phone}` } : deck,
    ),
    blocks: [
      { id: 'user', deck: 'phone', col: 0, label: 'P', shape: 'pawn' },
      {
        id: 'by-address',
        deck: 'tcp',
        col: 1,
        label: [...server.tcp][0]!,
        tone: 'amber',
        state: hit('tcp'),
      },
      {
        id: 'by-id',
        deck: 'quic',
        col: 1,
        label: `ID ${ID}`,
        tone: 'teal',
        state: hit('quic'),
      },
      ...(way ? [{ ...way, deck: 'way', state: 'active' as const }] : []),
    ],
    stats: {
      found,
      'QUIC to': server.quic.get(ID)!,
    },
  };
}
const yes = (reply: string) => (reply === 'not found' ? 'no' : 'yes');
const tcp = (from: string, col = 4): Way => ({
  id: `tcp-from-${from}`,
  label: `from ${from}`,
  tone: 'amber',
  col,
});
const quic = (col = 4): Way => ({
  id: 'quic-packet',
  label: `ID ${ID}`,
  tone: 'teal',
  col,
});

const frames: Frame[] = [
  frame(
    0,
    'Wi-Fi',
    'A phone loads two files at home. The server knows the TCP connection by the phone’s address and port, and the QUIC connection by an ID.',
    '–',
  ),
  frame(
    0,
    'Wi-Fi',
    'A TCP packet arrives. The server looks at where it comes from, and finds the connection.',
    yes(server.receiveTcp('Wi-Fi')),
    tcp('Wi-Fi'),
  ),
  frame(
    0,
    'Wi-Fi',
    'A QUIC packet arrives. It has the ID in it, and the server finds the connection by that.',
    yes(server.receiveQuic('Wi-Fi', ID)),
    quic(),
  ),
  frame(
    1,
    'mobile',
    'The phone leaves the house and changes to the mobile network. Now it has another address. Nobody has told the server.',
    '–',
  ),
  frame(
    1,
    'mobile',
    'A TCP packet comes from the new address.',
    '?',
    tcp('mobile'),
    {
      question: 'Which connection does the server find for it?',
      options: ['The one from the Wi-Fi', 'None'],
      answer: 'None',
      why: 'For TCP, the address is part of the name of the connection. Another address means another connection.',
    },
  ),
  frame(
    1,
    'mobile',
    'The server knows no such connection and answers with a reset. The download needs a new connection.',
    yes(server.receiveTcp('mobile')),
    { id: 'reset', label: 'RST', tone: 'rose', col: 1 },
  ),
  frame(
    2,
    'mobile',
    'A QUIC packet comes from the new address as well.',
    '?',
    quic(),
    {
      question: 'And now?',
      options: ['Not found either', 'Found by its ID'],
      answer: 'Found by its ID',
      why: 'The ID is in the packet, and it does not depend on the network.',
    },
  ),
];
const moved = server.receiveQuic('mobile', ID);
frames.push(
  frame(
    2,
    'mobile',
    'Found, with another address. Is it really the phone? The server sends a random value there to find out.',
    yes(moved),
    { id: 'challenge', label: 'value?', tone: 'violet', col: 1 },
  ),
);
server.answerToChallenge('mobile');
frames.push(
  frame(
    2,
    'mobile',
    'The phone sends the value back. So it does receive packets there, and the download goes on where it was.',
    yes(server.receiveQuic('mobile', ID)),
    { id: 'response', label: 'value', tone: 'violet', col: 4 },
  ),
);

export const scene: Scene = {
  title: 'The phone leaves the house',
  note: 'The tested model of how a server finds a connection. A real phone would not even try the old TCP connection from its new address. And with QUIC, it would change to a second ID of the same connection, so that nobody on the way can follow it.',
  chapters: ['At home', 'TCP on the road', 'QUIC on the road'],
  frames,
};

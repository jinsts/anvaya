// The lesson's scene: three photos share one connection, and one packet is lost.
// Slots, order and delivery come from the tested models.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { DELIVERED, LOST, PHOTOS, REPAIR } from './example';

const NAMES = ['photo 1', 'photo 2', 'photo 3'];
const TONES = ['blue', 'violet', 'amber'] as const;
const LETTERS = ['A', 'B', 'C'];
const which = (packet: { name: string }) => NAMES.indexOf(packet.name);

/** Where every packet is at the end of a slot. */
export function at(slot: number) {
  return DELIVERED.map((packet, i) => {
    if (packet.slot > slot) return 'server' as const;
    if (packet.usable <= slot) return 'handed over' as const;
    return i === LOST ? ('missing' as const) : ('held' as const);
  });
}

const decks: Deck[] = [
  {
    id: 'kernel',
    x: 0,
    y: 0,
    cols: PHOTOS.length,
    label: 'Client’s kernel: arrived, by position',
    tone: 'blue',
  },
  ...NAMES.map((name, i): Deck => ({
    id: name,
    x: i * 3.4,
    y: 3.6,
    cols: 3,
    label: `Photo ${LETTERS[i]}`,
    tone: TONES[i]!,
  })),
];

function frame(chapter: number, slot: number, text: string, ask?: Ask): Frame {
  const now = at(slot);
  const before = at(slot - 1);
  const count = [0, 0, 0];
  const blocks = PHOTOS.flatMap((packet, i) => {
    const photo = which(packet);
    const piece = count[photo]!++;
    const place = now[i]!;
    if (place === 'server') return [];
    const missing = place === 'missing';
    return [
      {
        id: `packet-${i}`,
        deck: place === 'handed over' ? NAMES[photo]! : 'kernel',
        col: place === 'handed over' ? piece : i,
        label: missing ? '?' : `${LETTERS[photo]}${piece + 1}`,
        tone: missing ? ('rose' as const) : TONES[photo]!,
        state: place === before[i] ? undefined : ('active' as const),
      },
    ];
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      slot,
      'handed over': `${now.filter((p) => p === 'handed over').length} of ${PHOTOS.length}`,
    },
  };
}
const back = PHOTOS[LOST]!.slot + REPAIR;

export const scene: Scene = {
  title: 'Three photos on one connection',
  note: `The tested model. Each photo has three packets, and one packet leaves in each slot. B1 is lost, and TCP repairs that ${REPAIR} slots later. The way to the client takes no time here.`,
  chapters: ['Taking turns', 'A gap', 'The repair'],
  frames: [
    frame(
      0,
      0,
      'The server sends the first piece of photo A. The number of its stream is written on it, so the client knows where it belongs.',
    ),
    frame(1, 1, 'Then it is the turn of photo B. But this packet is lost.', {
      question:
        'The next packet has the first piece of photo C. Can the browser use it?',
      options: ['Yes, it is another photo', 'No, not yet'],
      answer: 'No, not yet',
      why: 'TCP does not know about photos. To it, all this is one row of bytes, and one of them is missing.',
    }),
    frame(
      1,
      2,
      'C1 has arrived. TCP holds it back, because the bytes before it are missing.',
    ),
    frame(
      1,
      3,
      'A2 has arrived as well. Photo A has lost nothing, and yet it has to wait.',
    ),
    frame(
      1,
      back - 1,
      `Now ${at(back - 1).filter((p) => p === 'held').length} packets are waiting in the kernel, and all three photos stand still.`,
      {
        question: 'B1 comes again. What happens?',
        options: [
          'Only photo B goes on',
          'Everything that waited is handed over at once',
        ],
        answer: 'Everything that waited is handed over at once',
        why: 'The gap is closed, so all bytes up to the newest one are in order.',
      },
    ),
    frame(
      2,
      back,
      'The gap is closed. The kernel hands over everything that it has held back.',
    ),
    frame(
      2,
      PHOTOS.length - 1,
      'The last piece follows. A single lost packet has stopped three photos, not one.',
    ),
  ],
};

// The lesson's third scene: one broadcast in a loop of three switches, then
// with one link left unused. Every copy's place comes from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { stormHops } from './model';

export const LOOP = [
  [0, 1],
  [1, 2],
  [2, 0],
] as const;
export const TREE = [LOOP[0], LOOP[2]] as const;
export const loop = stormHops(LOOP, 0, 4);
export const tree = stormHops(TREE, 0, 2);

const decks: Deck[] = [
  { id: 's0', x: 2.5, y: 0, cols: 3, label: 'Switch 1', tone: 'teal' },
  { id: 's1', x: 0, y: 4, cols: 3, label: 'Switch 2', tone: 'teal' },
  { id: 's2', x: 6, y: 4, cols: 3, label: 'Switch 3', tone: 'teal' },
];

function frame(
  chapter: number,
  text: string,
  hop: number,
  ask?: Frame['ask'],
): Frame {
  const run = chapter === 2 ? tree : loop;
  const copies = hop === 0 ? [{ from: -1, to: 0 }] : run[hop - 1]!;
  return {
    chapter,
    text,
    decks,
    blocks: copies.map((copy, i): Block => ({
      id: `${chapter === 2 ? 'tree' : 'loop'} copy ${i}`,
      deck: `s${copy.to}`,
      col: 2 * i,
      label: 'all',
      tone: i === 0 ? 'amber' : 'rose',
      state: 'active',
    })),
    links: copies
      .filter((copy) => copy.from >= 0)
      .map(({ from, to }) => ({
        id: `crossed ${from}${to}`,
        from: `s${from}`,
        to: `s${to}`,
      })),
    stats: { hop, copies: copies.length },
    ask,
  };
}

export const scene: Scene = {
  title: 'One broadcast in a loop',
  note: 'The tested model of three switches. Each also sends every copy to its own hosts, which is not drawn. Arrows show the links the copies just crossed.',
  chapters: ['Flood', 'Round again', 'Leave one link unused'],
  frames: [
    frame(
      0,
      'Three switches, each linked to the other two. A host sends one broadcast to switch 1.',
      0,
    ),
    frame(0, 'Switch 1 floods it: one copy to switch 2, one to switch 3.', 1),
    frame(
      0,
      'Each floods its copy out of its other link. The two copies swap places.',
      2,
    ),
    frame(1, 'They flood again, and both copies are back at switch 1.', 3, {
      question: 'When do the copies stop?',
      options: ['After one lap', 'Once every table is full', 'Never'],
      answer: 'Never',
      why: 'A full table does not stop a broadcast, and an Ethernet header has no hop count to run out.',
    }),
    frame(
      1,
      'Switch 1 sends both on again. Every host receives this one broadcast over and over.',
      4,
    ),
    frame(
      2,
      'Now the switches agree to leave the link between 2 and 3 unused. The same broadcast comes in.',
      0,
    ),
    frame(2, 'Switch 1 floods it to both neighbours, as before.', 1),
    frame(
      2,
      'They have no other link to send it on. Every switch had it once, and it is over.',
      2,
    ),
  ],
};

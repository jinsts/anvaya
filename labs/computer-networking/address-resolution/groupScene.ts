// The lesson's second scene: which hosts have to look at a request, in ARP
// and in IPv6 neighbour discovery. The groups come from the tested model; the
// four addresses are invented.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { solicitedNode } from './model';

export const HOSTS = ['fd00::a', 'fd00::b', 'fd00::c', 'fd00::d'];
const NAMES = ['A', 'B', 'C', 'D'];
const TARGET = 2;
const group = solicitedNode(HOSTS[TARGET]!);
/** Everyone but A, the asker; and those of them in the target's group. */
export const reached = [1, 2, 3];
export const members = reached.filter(
  (i) => solicitedNode(HOSTS[i]!) === group,
);

const decks: Deck[] = [
  {
    id: 'link',
    x: 0,
    y: 0,
    cols: 4,
    names: NAMES,
    label: 'Link',
    tone: 'teal',
  },
  {
    id: 'card',
    x: 0.8,
    y: 2.9,
    cols: 4,
    names: NAMES,
    label: 'Card',
    tone: 'amber',
  },
  {
    id: 'kernel',
    x: 1.6,
    y: 5.8,
    cols: 4,
    names: NAMES,
    label: 'Kernel',
    tone: 'blue',
  },
];
function frame(
  chapter: number,
  text: string,
  deck: string,
  at: readonly number[],
  look: { stopped?: readonly number[]; ask?: Frame['ask'] } = {},
): Frame {
  const { stopped = [], ask } = look;
  const cube = (i: number, on: string, state: Block['state']): Block => ({
    id: `${chapter} to ${i}`,
    deck: on,
    col: i,
    label: chapter === 0 ? 'all' : 'grp',
    tone: chapter === 0 ? 'rose' : 'green',
    state,
  });
  return {
    chapter,
    text,
    decks,
    blocks: [
      ...at.map((i) => cube(i, deck, 'active')),
      ...stopped.map((i) => cube(i, 'card', 'muted')),
    ],
    stats: { 'kernels interrupted': deck === 'kernel' ? at.length : 0 },
    ask,
  };
}

export const scene: Scene = {
  title: 'Ask everyone, or ask a group',
  note: 'The tested model’s group addresses for four invented hosts. A looks for C. It assumes the frame reaches every network card and that each card filters groups exactly.',
  chapters: ['ARP: everyone', 'IPv6: a group'],
  frames: [
    frame(
      0,
      'With ARP, A’s request is a broadcast. It goes to B, C and D.',
      'link',
      reached,
    ),
    frame(0, 'Every network card has to accept a broadcast.', 'card', reached),
    frame(
      0,
      'So three kernels stop to read a question that only one of them can answer.',
      'kernel',
      reached,
    ),
    frame(
      1,
      `With IPv6, A builds a group address from the end of C’s address: ${group}.`,
      'link',
      reached,
      {
        ask: {
          question: 'Whose cards pass this frame on to the kernel?',
          options: ['B, C and D', 'Only C'],
          answer: 'Only C',
          why: 'A card listens to the groups of its own addresses, and B and D end differently.',
        },
      },
    ),
    frame(
      1,
      'The cards of B and D drop the frame by themselves. C’s kernel reads it and answers.',
      'kernel',
      members,
      { stopped: reached.filter((i) => !members.includes(i)) },
    ),
  ],
};

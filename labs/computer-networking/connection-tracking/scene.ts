// The lesson's first scene: six packets at the router, with the flows it
// tracks. Every rewrite, drop and entry is the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { STORY, tell, type Entry } from './model';

export const steps = tell();
const CLIENTS = ['10.0.0.1', '10.0.0.2'];
const PORTS = [40000, 40001];
const one = (
  id: string,
  x: number,
  y: number,
  label: string,
  tone: Deck['tone'],
): Deck => ({ id, x, y, cols: 1, label, tone });
const decks: Deck[] = [
  one('client 1', 0, 0, 'Client 1', 'blue'),
  one('client 2', 3.6, 0, 'Client 2', 'blue'),
  one('router', 0, 3.7, 'Router', 'amber'),
  {
    id: 'flows',
    x: 3.6,
    y: 3.7,
    cols: 3,
    // An empty cell between them keeps the port numbers apart.
    names: [String(PORTS[0]), '', String(PORTS[1])],
    label: 'Tracked flows',
    tone: 'violet',
  },
  one('server', 0, 7.4, 'Server', 'teal'),
  one('stranger', 3.6, 7.4, 'Stranger', 'rose'),
];

const flows = (table: readonly Entry[], fresh?: number): Block[] =>
  table.map((e) => ({
    id: `flow ${e.port}`,
    deck: 'flows',
    col: 2 * PORTS.indexOf(e.port),
    label: `c${CLIENTS.indexOf(e.host.split(':')[0]!) + 1}`,
    tone: e.replied ? 'green' : 'violet',
    state: e.port === fresh ? 'active' : undefined,
  }));

function frame(
  chapter: number,
  /** The story's packet, and whether the router has handled it. */
  step: number,
  handled: boolean,
  deck: string,
  /** The end of the packet that the router rewrites, as it reads here. */
  end: string,
  text: string,
  look: { ask?: Frame['ask']; dropped?: boolean } = {},
): Frame {
  const { packet } = steps[step]!;
  const table = handled
    ? steps[step]!.table
    : step === 0
      ? []
      : steps[step - 1]!.table;
  const port = Number(steps[step]!.verdict.forwarded && end.split(':')[1]);
  return {
    chapter,
    text,
    ask: look.ask,
    decks,
    blocks: [
      {
        id: `packet ${step}`,
        deck,
        col: 0,
        label: end,
        tone: look.dropped ? 'rose' : 'amber',
        state: look.dropped ? 'muted' : 'active',
      },
      ...flows(table, handled && deck === 'router' ? port : undefined),
    ],
    stats: { time: `${packet.at} s`, 'flows tracked': table.length },
  };
}
const sent = (step: number) => {
  const { verdict } = steps[step]!;
  if (!verdict.forwarded) throw new Error(`Packet ${step} was dropped`);
  return verdict;
};
const packet = (step: number) => STORY[step]!;

export const scene: Scene = {
  title: 'Six packets at the router',
  note: 'The tested model, with Linux’s default UDP times. A packet shows the address and port of its client side, the end the router rewrites. A flow turns green once a reply has come back.',
  chapters: [
    'Out and back',
    'The same port',
    'Nobody asked',
    'Too late, in time',
  ],
  frames: [
    frame(
      0,
      0,
      false,
      'client 1',
      packet(0).from,
      'Client 1 sends to the server from 10.0.0.1:40000. No reply could find that address from outside.',
    ),
    frame(
      0,
      0,
      true,
      'router',
      sent(0).from,
      'The router puts its own address in and notes the flow: port 40000 stands for client 1.',
    ),
    frame(
      0,
      1,
      false,
      'server',
      packet(1).to,
      'The server sees the router’s address and replies to it.',
    ),
    frame(
      0,
      1,
      true,
      'client 1',
      sent(1).to,
      'The reply matches the flow, so the router puts client 1’s address back and passes it in.',
    ),
    frame(
      1,
      2,
      false,
      'client 2',
      packet(2).from,
      'Client 2 sends to the same server, and happens to use port 40000 too.',
      {
        ask: {
          question: 'Which outside port does client 2 get?',
          options: ['40000, its own', 'A different one'],
          answer: 'A different one',
          why: 'With 40000 for both, the router could not tell whose reply had come.',
        },
      },
    ),
    frame(
      1,
      2,
      true,
      'router',
      sent(2).from,
      'It leaves from port 40001, and a second flow is noted. The server does not answer for a long time.',
    ),
    frame(
      2,
      3,
      false,
      'stranger',
      packet(3).to,
      'Somebody else sends a packet to the router’s port 40000.',
      {
        ask: {
          question: 'That port stands for client 1. Does the packet get in?',
          options: ['Yes', 'No'],
          answer: 'No',
          why: 'The flow is between client 1 and the server. The other end has to match too.',
        },
      },
    ),
    frame(
      2,
      3,
      true,
      'router',
      packet(3).to,
      'It matches no flow, so the router drops it. Nobody inside asked for it.',
      { dropped: true },
    ),
    frame(
      3,
      4,
      false,
      'server',
      packet(4).to,
      'At 32 seconds, the server answers client 2 for the first time. The flow has been quiet for 30.',
      {
        ask: {
          question: 'Does the answer get in?',
          options: ['Yes, client 2 asked', 'No, the flow is forgotten'],
          answer: 'No, the flow is forgotten',
          why: 'A flow without a reply is kept for 30 quiet seconds, and they have just passed.',
        },
      },
    ),
    frame(
      3,
      4,
      true,
      'router',
      packet(4).to,
      'The flow is gone, and the answer is dropped like the stranger’s packet.',
      { dropped: true },
    ),
    frame(
      3,
      5,
      false,
      'server',
      packet(5).to,
      'At 100 seconds the server has something more for client 1, whose flow has been quiet for 99.',
    ),
    frame(
      3,
      5,
      true,
      'client 1',
      sent(5).to,
      'It gets in. A flow that has had a reply is kept for 120 quiet seconds.',
    ),
  ],
};

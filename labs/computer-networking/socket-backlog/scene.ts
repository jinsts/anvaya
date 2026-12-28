// The lesson's scene: five clients, a program that pauses, and an accept queue
// with three places. Every place and time comes from the tested model.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { PAUSE } from './example';
import { SYN_EVERY, dropped, room, solve } from './model';

const places = room(PAUSE.backlog);
const outcomes = solve(PAUSE);
const drops = PAUSE.arrivals.map((_, client) => dropped(PAUSE, client));

const decks: Deck[] = [
  {
    id: 'outside',
    x: 0,
    y: 0,
    cols: PAUSE.arrivals.length,
    label: 'Clients whose SYN was dropped',
    tone: 'rose',
  },
  {
    id: 'queue',
    x: 0,
    y: 2.9,
    cols: places,
    label: 'Accept queue',
    tone: 'amber',
  },
  {
    id: 'program',
    x: 0,
    y: 5.8,
    cols: PAUSE.arrivals.length,
    label: 'Accepted by the program',
    tone: 'green',
  },
];

/** Where each client is once everything at `time` has happened. */
export function at(time: number) {
  const queue = outcomes
    .map((o, client) => ({ ...o, client }))
    .filter(
      (o) =>
        o.connected !== null &&
        o.connected <= time &&
        (o.accepted === null || o.accepted > time),
    )
    .sort((a, b) => a.connected! - b.connected!)
    .map((o) => o.client);
  return PAUSE.arrivals.flatMap((arrival, client) => {
    if (arrival > time) return [];
    const place = queue.indexOf(client);
    if (place >= 0) return [{ client, deck: 'queue', col: place }];
    const { accepted } = outcomes[client]!;
    const deck = accepted !== null && accepted <= time ? 'program' : 'outside';
    return [{ client, deck, col: client }];
  });
}

const TONES = { outside: 'rose', queue: 'amber', program: 'green' } as const;

/** `since` is the time of the step before; what happened after it is new. */
function frame(
  chapter: number,
  since: number,
  time: number,
  text: string,
  ask?: Ask,
): Frame {
  const now = at(time);
  const before = at(since);
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: now.map(({ client, deck, col }) => ({
      id: `client ${client + 1}`,
      deck,
      col,
      label: String(client + 1),
      shape: 'pawn' as const,
      tone: TONES[deck as keyof typeof TONES],
      state:
        before.find((b) => b.client === client)?.deck !== deck ||
        drops[client]!.some((t) => t > since && t <= time)
          ? ('active' as const)
          : undefined,
    })),
    stats: {
      'time in ms': time,
      'SYNs dropped': drops.flat().filter((t) => t <= time).length,
    },
  };
}

export const scene: Scene = {
  title: 'Waiting for the next SYN',
  note: `The tested model with a backlog of ${PAUSE.backlog}. The program pauses for ${PAUSE.accepts[0]!.toLocaleString('en')} ms and then accepts a connection every 100 ms. The times are illustrative; a SYN is repeated every ${SYN_EVERY.toLocaleString('en')} ms, as recorded.`,
  chapters: ['The program pauses', 'The program is back', 'A second late'],
  frames: [
    frame(
      0,
      -1,
      0,
      'The program has just stopped. Client 1 connects anyway: the kernel finishes the handshake and queues the connection.',
    ),
    frame(
      0,
      0,
      200,
      'Clients 2 and 3 follow. The backlog is 2, and the queue now holds one more than that.',
    ),
    frame(
      0,
      200,
      400,
      'The SYNs of clients 4 and 5 are dropped. Each sets a timer for one second and hears nothing until then.',
    ),
    frame(
      0,
      400,
      1400,
      'The timers run out, and both try again. The queue is still full, so both SYNs are dropped a second time.',
    ),
    frame(
      1,
      1400,
      1500,
      'The program is back and accepts client 1. The queue has room again.',
      {
        question: 'Does client 4 get the free place now?',
        options: ['Yes', 'No'],
        answer: 'No',
        why: 'The server has kept nothing of its SYN and cannot call it back. Client 4 does not know that there is room.',
      },
    ),
    frame(
      1,
      1500,
      1700,
      'Clients 2 and 3 are accepted. The queue is empty, but clients 4 and 5 are still waiting for their timers.',
    ),
    frame(
      2,
      1700,
      2300,
      'Client 4’s third SYN gets in, and the program takes the connection at once. It had been free for 600 ms.',
    ),
    frame(
      2,
      2300,
      2400,
      'Client 5 follows. Both needed 2,000 ms to connect, although the pause was only 1,500 ms long.',
    ),
  ],
};

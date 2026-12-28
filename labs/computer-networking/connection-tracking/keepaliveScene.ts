// The lesson's third scene: a timer that keepalives restart, or miss. The
// tested model decides when the entry ends.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { NatRouter, ROUTER, SERVER } from './model';

const CLIENT = '10.0.0.1:40000';
/** Seconds one cube of the timer stands for. */
const CUBE = 20;
export const LIMIT = ROUTER.idle.replied;

/** An answered flow, then a client packet at every time in `keepalives`. */
export function flow(keepalives: readonly number[]) {
  const nat = new NatRouter(ROUTER);
  const out = nat.handle({ at: 0, on: 'lan', from: CLIENT, to: SERVER });
  if (!out.forwarded) throw new Error('The first packet was dropped');
  nat.handle({ at: 0, on: 'wan', from: SERVER, to: out.from });
  for (const at of keepalives)
    nat.handle({ at, on: 'lan', from: CLIENT, to: SERVER });
  return {
    left: (at: number) => {
      const [entry] = nat.table(at);
      return entry ? entry.lastSeen + LIMIT - at : 0;
    },
    update: (at: number) =>
      nat.handle({ at, on: 'wan', from: SERVER, to: out.from }).forwarded,
  };
}
const every = (step: number, until: number) =>
  Array.from({ length: Math.floor(until / step) }, (_, i) => (i + 1) * step);

function frame(
  chapter: number,
  at: number,
  keepalives: readonly number[],
  text: string,
  look: {
    message?: { deck: string; label: string; dropped?: boolean };
    ask?: Frame['ask'];
  } = {},
): Frame {
  const left = flow(keepalives).left(at);
  const { message, ask } = look;
  return {
    chapter,
    text,
    ask,
    decks: [
      { id: 'client', x: 0, y: 0, cols: 2, label: 'Client', tone: 'blue' },
      {
        id: 'timer',
        x: 0.4,
        y: 2.9,
        cols: LIMIT / CUBE,
        names: Array.from({ length: LIMIT / CUBE }, (_, i) =>
          String((i + 1) * CUBE),
        ),
        label: 'Router: seconds left',
        tone: 'amber',
      },
      { id: 'server', x: 0.8, y: 5.8, cols: 2, label: 'Server', tone: 'teal' },
    ],
    blocks: [
      ...Array.from({ length: Math.ceil(left / CUBE) }, (_, col): Block => ({
        id: `time ${col}`,
        deck: 'timer',
        col,
        label: '',
        tone: 'green',
      })),
      ...(message
        ? [
            {
              id: `${message.label} ${at}`,
              deck: message.deck,
              col: 0,
              label: message.label,
              tone: message.dropped ? ('rose' as const) : ('violet' as const),
              state: message.dropped ? ('muted' as const) : ('active' as const),
            },
          ]
        : []),
    ],
    stats: { time: `${at.toLocaleString('en-US')} s`, 'seconds left': left },
  };
}

export const often = every(100, 10_000);
export const scene: Scene = {
  title: 'Restarting the router’s timer',
  note: `The tested model, with an entry that lives ${LIMIT} quiet seconds. Each green cube is ${CUBE} of them. “ka” is a keepalive.`,
  chapters: ['Every 100 seconds', 'Every 1,000 seconds'],
  frames: [
    frame(
      0,
      0,
      [],
      'The last message has just gone by, so the entry has its full 120 seconds.',
    ),
    frame(0, 80, [], 'After 80 quiet seconds, 40 are left.'),
    frame(
      0,
      100,
      [100],
      'At 100 seconds the client sends a keepalive. It passes the router, and the timer starts over.',
      { message: { deck: 'server', label: 'ka' } },
    ),
    frame(
      0,
      10_000,
      often,
      'A hundred keepalives later the entry is still there, and an update from the server gets in.',
      {
        message: { deck: 'client', label: 'upd' },
        ask: {
          question: 'What if a keepalive goes out only every 1,000 seconds?',
          options: ['It works, more slowly', 'The entry ends first'],
          answer: 'The entry ends first',
          why: 'Nothing restarts the timer in the first 120 seconds.',
        },
      },
    ),
    frame(
      1,
      80,
      [],
      'The timer starts the same way, with 40 seconds left at 80.',
    ),
    frame(
      1,
      120,
      [],
      'At 120 seconds it runs out. The first keepalive is still 880 seconds away.',
    ),
    frame(
      1,
      500,
      [],
      'An update at 500 seconds has no entry to match, and the router drops it.',
      { message: { deck: 'timer', label: 'upd', dropped: true } },
    ),
  ],
};

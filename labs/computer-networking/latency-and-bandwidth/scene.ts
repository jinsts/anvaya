// The lesson's first scene: the running request over a 150 ms round trip.
// Times and rounds come from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  MSS,
  PAGE,
  PAGE_BANDWIDTH,
  PAGE_RTTS,
  fetchTiming,
  transmissionMs,
} from './model';

const RTT = PAGE_RTTS[1];
export const timing = fetchTiming(RTT, PAGE_BANDWIDTH, PAGE);
const PER_CUBE = 2;

/** When the last byte of each round reaches the client. */
export const arrivals = (() => {
  const response = timing.phases.at(-1)!;
  let start = response.start;
  let left = PAGE.bytes;
  return timing.rounds.map((segments) => {
    const sent = Math.min(segments * MSS, left);
    const transmit = transmissionMs(sent, PAGE_BANDWIDTH);
    const arrives = start + transmit + RTT / 2;
    left -= sent;
    start += Math.max(RTT, transmit);
    return arrives;
  });
})();

const decks: Deck[] = [
  { id: 'client', x: 0, y: 0, cols: 6, label: 'Client', tone: 'blue' },
  { id: 'server', x: 0.8, y: 4, cols: 6, label: 'Server', tone: 'blue' },
];
const ms = (t: number) => `${t.toFixed(1)} ms`;
const end = (name: string) => timing.phases.find((p) => p.name === name)!.end;
const piece = (
  id: string,
  deck: string,
  label: string,
  tone: Block['tone'],
  col = 0,
): Block => ({ id, deck, col, label, tone, state: 'active' });

/** The page's segments that have arrived after `rounds` rounds. */
function page(rounds: number): Block[] {
  let first = 0;
  return timing.rounds.slice(0, rounds).flatMap((segments, r) => {
    const cubes = segments / PER_CUBE;
    const from = first;
    first += cubes;
    return Array.from({ length: cubes }, (_, i): Block => ({
      id: `data ${from + i}`,
      deck: 'client',
      col: (from + i) % 6,
      z: Math.floor((from + i) / 6),
      label: String(r + 1),
      tone: 'green',
      state: r === rounds - 1 ? 'active' : undefined,
    }));
  });
}

function frame(
  chapter: number,
  at: number,
  text: string,
  blocks: Block[],
  rounds = 0,
  ask?: Frame['ask'],
): Frame {
  const segments = timing.rounds.slice(0, rounds).reduce((a, b) => a + b, 0);
  return {
    chapter,
    text,
    decks,
    blocks,
    stats: { time: ms(at), 'segments received': segments },
    ask,
  };
}

const [one, two, three] = timing.rounds as [number, number, number];
export const scene: Scene = {
  title: `Where ${ms(timing.done)} go`,
  note: `The tested model: a ${PAGE.bytes / 1024} KiB page over HTTPS, a ${RTT} ms round trip, ${PAGE_BANDWIDTH} Mbps and a ${PAGE.serverMs} ms server, with no loss or queues. A green cube is ${PER_CUBE} segments, numbered by round. The name server is not drawn.`,
  chapters: ['Set up', 'First bytes', 'Rounds that double'],
  frames: [
    frame(
      0,
      end('dns'),
      `The client looks up the server’s name. That costs one round trip, ${RTT} ms, before it even knows whom to call.`,
      [piece('dns', 'client', 'DNS', 'violet')],
    ),
    frame(
      0,
      end('dns') + RTT / 2,
      'It opens a TCP connection. Its first packet takes half a round trip to reach the server.',
      [piece('tcp', 'server', 'SYN', 'teal')],
    ),
    frame(
      0,
      end('tcp'),
      'The answer takes the other half. The connection is open, and nothing useful has been sent yet.',
      [piece('tcp', 'client', 'ACK', 'teal')],
    ),
    frame(
      0,
      end('tls13'),
      'TLS 1.3 sets up encryption with one more round trip.',
      [piece('tls', 'client', 'TLS', 'amber')],
    ),
    frame(
      1,
      end('request'),
      'Now the request itself can go. It arrives half a round trip later.',
      [piece('get', 'server', 'GET', 'rose')],
    ),
    frame(
      1,
      end('server'),
      `The server needs ${PAGE.serverMs} ms to build the page: ${timing.rounds.reduce((a, b) => a + b, 0)} segments.`,
      [piece('get', 'server', 'GET', 'rose')],
      0,
      {
        question: 'How many segments does it send at once?',
        options: ['All of them', String(one), '1'],
        answer: String(one),
        why: 'On a new connection the sender does not know what the path can take, so it starts with a small window.',
      },
    ),
    frame(
      1,
      arrivals[0]!,
      `The first ${one} segments arrive. The very first byte came at ${ms(timing.firstByte)}, and now the server waits for acknowledgements.`,
      page(1),
      1,
    ),
    frame(
      2,
      arrivals[1]!,
      `One round trip later, ${two} more. Every acknowledged segment lets the server send two.`,
      page(2),
      2,
      {
        question: 'Would a link ten times as fast make this much quicker?',
        options: ['Yes, about ten times', 'Hardly at all'],
        answer: 'Hardly at all',
        why: `Sending these ${two} segments took ${ms(transmissionMs(two * MSS, PAGE_BANDWIDTH))}. The rest of the round trip was waiting.`,
      },
    ),
    frame(
      2,
      arrivals[2]!,
      `The last ${three} complete the page. The link was idle for most of that time, waiting for round trips.`,
      page(3),
      3,
    ),
  ],
};

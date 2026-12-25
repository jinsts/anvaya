// The lesson's first scene: the worked example, with what the server and a
// third host do with the same frames. Every cache is the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  CLIENT,
  LESSON_EVENTS,
  LESSON_TIMEOUT,
  SERVER,
  trace,
  type Entry,
  type Event,
} from './model';

const OTHER = { ip: '10.0.0.3', mac: '02:00:00:00:00:03' };
const ASK: Event = {
  at: 0,
  kind: 'arp',
  op: 'request',
  senderIp: CLIENT.ip,
  senderMac: CLIENT.mac,
  targetIp: SERVER.ip,
};
const announcement = LESSON_EVENTS[5]!;
export const client = trace(CLIENT, LESSON_TIMEOUT, LESSON_EVENTS);
export const server = trace(SERVER, LESSON_TIMEOUT, [ASK]);
export const other = trace(OTHER, LESSON_TIMEOUT, [ASK, announcement]);
export const moved = announcement.kind === 'arp' ? announcement.senderMac : '';

type Host = 'client' | 'server' | 'other';
const CACHE = 3;
const decks: Deck[] = (['client', 'server', 'other'] as Host[]).map(
  (id, i) => ({
    id,
    x: 0.8 * i,
    y: 2.9 * i,
    cols: 4,
    names: ['', '', '', 'ARP'],
    label: { client: 'Client', server: 'Server', other: 'Host 3' }[id],
    tone: id === 'other' ? 'amber' : 'blue',
  }),
);
const end = (mac: string) => mac.slice(-3);

function entries(
  host: Host,
  cache: readonly Entry[],
  fresh?: boolean,
): Block[] {
  return cache.map((e) => ({
    id: `${host} knows ${e.ip}`,
    deck: host,
    col: CACHE,
    label: end(e.mac),
    tone: 'violet',
    state: fresh ? 'active' : undefined,
  }));
}
const cube = (
  id: string,
  deck: Host,
  col: number,
  label: string,
  state?: Block['state'],
): Block => ({
  id,
  deck,
  col,
  label,
  tone: label === 'UDP' ? 'green' : 'rose',
  state,
});
const TWO = [0, 1];

function frame(
  chapter: number,
  at: number,
  text: string,
  blocks: Block[],
  waiting: number,
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    decks,
    blocks,
    stats: { time: `${at} s`, 'packets waiting': waiting },
    ask,
  };
}

const known = client[2]!.cache;
const serverKnows = entries('server', server[0]!.cache);
const updated = client[5]!.cache;
const late = LESSON_EVENTS.at(-1)!.at;

export const scene: Scene = {
  title: 'Who has this address?',
  note: `The tested model, with entries forgotten after ${LESSON_TIMEOUT} seconds. The violet cube is a host’s ARP entry, shown as the end of the MAC address it holds.`,
  chapters: ['Ask', 'Answer', 'Overhear', 'A new address', 'Forget'],
  frames: [
    frame(
      0,
      0,
      `A program sends two packets to ${SERVER.ip}. The client has no MAC address for it, so both wait.`,
      TWO.map((i) => cube(`packet ${i}`, 'client', i, 'UDP', 'active')),
      2,
      {
        question: 'How many requests does the client send?',
        options: ['One', 'Two, one per packet'],
        answer: 'One',
        why: 'Both packets wait for the same answer.',
      },
    ),
    frame(
      0,
      0,
      `It broadcasts one request to every host: who has ${SERVER.ip}? Tell ${CLIENT.ip}, at ${end(CLIENT.mac)}.`,
      [
        ...TWO.map((i) => cube(`packet ${i}`, 'client', i, 'UDP')),
        cube('ask', 'server', 2, 'ask', 'active'),
        cube('ask copy', 'other', 2, 'ask', 'active'),
      ],
      2,
      {
        question: 'Who writes down the client’s address?',
        options: ['Only the server', 'Both', 'Neither, it was a question'],
        answer: 'Only the server',
        why: 'The request was for the server, which will probably have to send something back.',
      },
    ),
    frame(
      0,
      0,
      'The server adds the client. Host 3 was not asked and has no entry for the client, so it ignores the frame.',
      [
        ...TWO.map((i) => cube(`packet ${i}`, 'client', i, 'UDP')),
        ...entries('server', server[0]!.cache, true),
        cube('ask copy', 'other', 2, 'ask', 'muted'),
        ...entries('other', other[0]!.cache),
      ],
      2,
    ),
    frame(
      1,
      0,
      `The server replies to the client alone. Now the client knows: ${SERVER.ip} is at ${end(SERVER.mac)}.`,
      [
        ...TWO.map((i) => cube(`packet ${i}`, 'client', i, 'UDP')),
        cube('answer', 'client', 2, 'ans', 'active'),
        ...entries('client', known, true),
        ...serverKnows,
      ],
      2,
    ),
    frame(
      1,
      0,
      'Both waiting packets leave at once.',
      [
        ...TWO.map((i) => cube(`packet ${i}`, 'server', i, 'UDP', 'active')),
        ...entries('client', known),
        ...serverKnows,
      ],
      0,
    ),
    frame(
      1,
      1,
      'A second later there is another packet. The address is known, so it goes straight out.',
      [
        cube('packet 2', 'server', 0, 'UDP', 'active'),
        ...entries('client', client[3]!.cache),
        ...serverKnows,
      ],
      0,
    ),
    frame(
      2,
      2,
      'Host 3 broadcasts a request for a fourth host. The client hears it and learns nothing.',
      [
        cube('overheard', 'client', 2, 'ask', 'muted'),
        ...entries('client', client[4]!.cache),
        ...serverKnows,
      ],
      0,
    ),
    frame(
      3,
      3,
      `${SERVER.ip} moves to another machine, at ${end(moved)}. It broadcasts a request for its own address: an announcement.`,
      [
        cube('announce', 'client', 2, 'ask', 'active'),
        cube('announce copy', 'other', 2, 'ask', 'active'),
        ...entries('client', client[4]!.cache),
      ],
      0,
      {
        question: 'Whose cache changes?',
        options: ['The client’s', 'Host 3’s', 'Both'],
        answer: 'The client’s',
        why: 'It already has an entry for that address. An announcement updates entries and adds none.',
      },
    ),
    frame(
      3,
      3,
      `The client’s entry now says ${end(moved)}. Host 3 still has none, and will ask when it needs one.`,
      [
        ...entries('client', updated, true),
        ...entries('other', other[1]!.cache),
      ],
      0,
    ),
    frame(
      4,
      late,
      `At ${late} seconds there is a packet again. The entry was ${late - updated[0]!.seen} seconds old, so it is gone.`,
      [cube('packet 3', 'client', 0, 'UDP', 'active')],
      1,
    ),
    frame(
      4,
      late,
      'The client asks everyone again. Forgetting also clears a wrong entry that nobody corrected.',
      [
        cube('packet 3', 'client', 0, 'UDP'),
        cube('again', 'server', 2, 'ask', 'active'),
        cube('again copy', 'other', 2, 'ask', 'active'),
      ],
      1,
    ),
  ],
};

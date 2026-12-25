// The lesson's first scene: one request crosses a router. Addresses and times
// to live come from the recorded SYN; sizes from the tested model.
import type { Block, Deck, Frame, Scene, Tag } from '../../../src/lib/scene';
import { ETHERNET, IPV4, TCP } from './encapsulation';
import { dissect, fromHex, type Layer } from './frame';
import hops from './hops.json';

/** An invented request size; the headers are the recorded ones. */
export const REQUEST = 100;
const near = dissect(fromHex(hops.frames.client0));
const far = dissect(fromHex(hops.frames.server0));
const read = (fields: typeof near, layer: Layer, name: string) =>
  fields.find((f) => f.layer === layer && f.name === name)!.value;
const TTL = [near, far].map((f) => read(f, 'IPv4', 'Time to live'));

type Host = 'client' | 'router' | 'server';
const HOSTS: Host[] = ['client', 'router', 'server'];
const COLUMNS = ['Eth', 'IP', 'TCP', 'data'];
const decks: Deck[] = HOSTS.map((id, i) => ({
  id,
  x: 0.8 * i,
  y: 2.9 * i,
  cols: COLUMNS.length,
  label: { client: 'Client', router: 'Router', server: 'shop.test' }[id],
  tone: id === 'router' ? 'amber' : 'blue',
}));
const PARTS = {
  eth: { col: 0, label: 'Eth', tone: 'rose', bytes: ETHERNET.bytes },
  eth2: { col: 0, label: 'Eth', tone: 'rose', bytes: ETHERNET.bytes },
  ip: { col: 1, label: 'IP', tone: 'violet', bytes: IPV4.bytes },
  tcp: { col: 2, label: 'TCP', tone: 'teal', bytes: TCP.bytes },
  app: { col: 3, label: 'GET', tone: 'green', bytes: REQUEST },
} as const;
type Part = keyof typeof PARTS;

function frame(
  chapter: number,
  host: Host,
  parts: Part[],
  text: string,
  look: { reads?: Part; adds?: Part; ttl?: string; ask?: Frame['ask'] } = {},
): Frame {
  const lit = look.adds ?? look.reads;
  const blocks: Block[] = parts.map((id) => ({
    id,
    deck: host,
    col: PARTS[id].col,
    label: PARTS[id].label,
    tone: PARTS[id].tone,
    state: id === lit ? 'active' : undefined,
  }));
  const tags: Tag[] = look.reads
    ? [
        {
          id: 'reads',
          deck: host,
          col: PARTS[look.reads].col,
          label: 'reads',
        },
      ]
    : [];
  return {
    chapter,
    text,
    decks,
    blocks,
    tags,
    stats: {
      bytes: parts.reduce((sum, id) => sum + PARTS[id].bytes, 0),
      'time to live': look.ttl ?? '–',
    },
    ask: look.ask,
  };
}

const PORT = read(near, 'TCP', 'Destination port');
const SERVER = read(near, 'IPv4', 'Destination');

export const scene: Scene = {
  title: 'One request, three headers, two links',
  note: `The tested model with the recording’s addresses. The request’s ${REQUEST} bytes are an invented size, and TLS, which would encrypt them, is left out.`,
  chapters: ['Wrap', 'Cross the router', 'Unwrap'],
  frames: [
    frame(
      0,
      'client',
      ['app'],
      `The program hands over ${REQUEST} bytes. It knows nothing about cables or routes.`,
      { adds: 'app' },
    ),
    frame(
      0,
      'client',
      ['tcp', 'app'],
      `TCP puts its header in front: ${TCP.bytes} bytes with the port, ${PORT}, and the position of these bytes in the stream.`,
      { adds: 'tcp' },
    ),
    frame(
      0,
      'client',
      ['ip', 'tcp', 'app'],
      `IP adds ${IPV4.bytes} more: from the client, to ${SERVER}. To IP, TCP’s header is just more bytes to carry.`,
      {
        adds: 'ip',
        ttl: TTL[0],
        ask: {
          question:
            'Ethernet goes on next. Whose Ethernet address does it name?',
          options: ['The server’s', 'The router’s'],
          answer: 'The router’s',
          why: 'Ethernet only reaches the other end of this link, and that is the router.',
        },
      },
    ),
    frame(
      0,
      'client',
      ['eth', 'ip', 'tcp', 'app'],
      `Ethernet adds ${ETHERNET.bytes} bytes addressed to the router, the next stop. Now it is a frame, ready to send.`,
      { adds: 'eth', ttl: TTL[0] },
    ),
    frame(
      1,
      'router',
      ['eth', 'ip', 'tcp', 'app'],
      'The router reads the Ethernet header. The frame is for it, so the frame has done its job.',
      { reads: 'eth', ttl: TTL[0] },
    ),
    frame(
      1,
      'router',
      ['ip', 'tcp', 'app'],
      `Next, the IP header: for ${SERVER}, on its other link. It takes one off the time to live.`,
      {
        reads: 'ip',
        ttl: TTL[1],
        ask: {
          question: 'Does the router read the TCP header too?',
          options: ['Yes, to find the port', 'No'],
          answer: 'No',
          why: 'The IP address is enough to forward the packet. TCP’s header is for the server.',
        },
      },
    ),
    frame(
      1,
      'router',
      ['eth2', 'ip', 'tcp', 'app'],
      'It goes no deeper. It puts on a new Ethernet header, this time addressed to the server.',
      { adds: 'eth2', ttl: TTL[1] },
    ),
    frame(
      2,
      'server',
      ['eth2', 'ip', 'tcp', 'app'],
      'The server opens them from the outside in. Ethernet: for me, and inside is IP.',
      { reads: 'eth2', ttl: TTL[1] },
    ),
    frame(
      2,
      'server',
      ['ip', 'tcp', 'app'],
      'IP: also for me, and inside is TCP.',
      { reads: 'ip', ttl: TTL[1] },
    ),
    frame(
      2,
      'server',
      ['tcp', 'app'],
      `TCP: port ${PORT}, so the bytes belong to the web server’s connection.`,
      { reads: 'tcp' },
    ),
    frame(
      2,
      'server',
      ['app'],
      `The program receives the same ${REQUEST} bytes the client’s program sent, and none of the headers.`,
      { adds: 'app' },
    ),
  ],
};

// The lesson's third scene: one packet to the server and its answer, with
// each machine's own lookup. The journeys are the tested model's.
import type { Frame, Scene } from '../../../src/lib/scene';
import { formatCidr, networkOf, parseCidr } from '../ip-addressing/model';
import { MACHINES, SERVER_ADDRESS, follow, type Journey } from './model';
import { packet, path } from './pathView';

export const CLIENT_ADDRESS = '10.0.0.1';
export const there = follow(MACHINES, 'client', SERVER_ADDRESS, 64);
export const back = follow(MACHINES, 'server', CLIENT_ADDRESS, 64);

function hop(
  chapter: number,
  { hops }: Journey,
  i: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const h = hops[i]!;
  return path(
    chapter,
    text,
    [packet(chapter === 0 ? 'request' : 'answer', h.machine, h.ttl)],
    {
      to: chapter === 0 ? SERVER_ADDRESS : CLIENT_ADDRESS,
      'route here': h.route
        ? formatCidr(networkOf(parseCidr(h.route)))
        : 'delivered',
      'next hop': h.next ?? '–',
    },
    ask,
  );
}

export const scene: Scene = {
  title: 'One look-up at a time',
  note: 'The tested model. The number on the packet is its TTL when it arrives; the sender chose 64.',
  chapters: ['To the server', 'And back'],
  frames: [
    hop(
      0,
      there,
      0,
      'The client looks up 203.0.113.80. Its default route says: give it to 10.0.0.254, which is router 1.',
    ),
    hop(
      0,
      there,
      1,
      'Router 1 looks the same address up in its own table. Its default route points to router 2.',
      {
        question: 'What will the TTL be when router 2 gets the packet?',
        options: ['64', '63'],
        answer: '63',
        why: 'Every router takes one off before it sends the packet on.',
      },
    ),
    hop(
      0,
      there,
      2,
      'Router 2 is attached to 203.0.113.0/24, so the server is its neighbour. No further router is needed.',
    ),
    hop(
      0,
      there,
      3,
      'The server has the address. Three machines read their tables, and none of them knew the whole path.',
    ),
    hop(
      1,
      back,
      0,
      'The answer is a new packet, for 10.0.0.1. The server knows nothing of the way it came and asks its own table.',
    ),
    hop(1, back, 1, 'Router 2 sends it along its default route, to router 1.'),
    hop(
      1,
      back,
      2,
      'Router 1 is attached to 10.0.0.0/24, the client’s network.',
    ),
    hop(
      1,
      back,
      3,
      'Delivered. The way back was looked up separately, and it need not be the same.',
    ),
  ],
};

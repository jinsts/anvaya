// The lesson's fourth scene: probes with a short TTL, and a packet caught in a
// loop. The journeys are the tested model's; the tests check that the reports
// come from the machines in the recording.
import type { Block, Scene } from '../../../src/lib/scene';
import { LOST_ADDRESS, MACHINES, SERVER_ADDRESS, follow } from './model';
import { packet, path } from './pathView';

export const probes = [1, 2, 3].map((ttl) =>
  follow(MACHINES, 'client', SERVER_ADDRESS, ttl),
);
export const loop = follow(MACHINES, 'client', LOST_ADDRESS, 64);
const seen = (i: number) => loop.hops[i]!;

const report = (i: number, label = 'exp'): Block => ({
  id: `report ${i}`,
  deck: 'client',
  col: 1,
  label,
  tone: 'rose',
  state: 'active',
});
const stats = (sent: number, from = '–') => ({
  'TTL sent': sent,
  'report from': from,
});

export const scene: Scene = {
  title: 'Finding routers with a short TTL',
  note: 'The tested model; the recorded reports came from the same machines. The number on a packet is its TTL when it arrives, and “exp” is an ICMP Time Exceeded report; “prt” is Port Unreachable.',
  chapters: ['TTL 1', 'TTL 2', 'TTL 3', 'A loop'],
  frames: [
    path(
      0,
      'A probe with a TTL of 1 reaches router 1, which would have to lower it to 0.',
      [packet('probe 1', 'router 1', 1)],
      stats(1),
    ),
    path(
      0,
      'So it throws the packet away and tells the client. The report’s sender gives router 1 away.',
      [packet('probe 1', 'router 1', 1, 'muted'), report(1)],
      stats(1, probes[0]!.from!),
      {
        question: 'Who will answer a probe with a TTL of 2?',
        options: ['Router 1', 'Router 2', 'The server'],
        answer: 'Router 2',
        why: 'Router 1 lowers it to 1 and passes it on. It runs out one machine further.',
      },
    ),
    path(
      1,
      'It arrives at router 2 with a TTL of 1.',
      [packet('probe 2', 'router 2', probes[1]!.hops[2]!.ttl)],
      stats(2),
    ),
    path(
      1,
      'Router 2 reports it. The client now knows the second machine on the way.',
      [
        packet('probe 2', 'router 2', probes[1]!.hops[2]!.ttl, 'muted'),
        report(2),
      ],
      stats(2, probes[1]!.from!),
    ),
    path(
      2,
      'With a TTL of 3 the probe reaches the server. The server does not forward it, so a TTL of 1 is enough here.',
      [packet('probe 3', 'server', probes[2]!.hops[3]!.ttl)],
      stats(3),
    ),
    path(
      2,
      'No program uses that port, and the server says so with another report: port unreachable. The path is complete.',
      [
        packet('probe 3', 'server', probes[2]!.hops[3]!.ttl, 'muted'),
        report(3, 'prt'),
      ],
      stats(3, probes[2]!.from!),
    ),
    path(
      3,
      'Now a packet for 198.51.100.9, an address no machine here has. Router 1 passes it to its default, router 2.',
      [packet('lost', seen(1).machine, seen(1).ttl)],
      stats(64),
    ),
    path(
      3,
      'Router 2 has no better route either. Its default is router 1.',
      [packet('lost', seen(2).machine, seen(2).ttl)],
      stats(64),
      {
        question: 'What ends this?',
        options: ['A router notices the loop', 'The TTL runs out'],
        answer: 'The TTL runs out',
        why: 'Each router looks only at the destination. Neither remembers that it has seen this packet.',
      },
    ),
    path(
      3,
      'Back at router 1, with one less. And so on, back and forth.',
      [packet('lost', seen(3).machine, seen(3).ttl)],
      stats(64),
    ),
    path(
      3,
      `At its ${loop.hops.length - 1}th stop the TTL is 1. Router 2 throws the packet away and reports it.`,
      [
        packet(
          'lost',
          loop.hops.at(-1)!.machine,
          loop.hops.at(-1)!.ttl,
          'muted',
        ),
        report(4),
      ],
      stats(64, loop.from!),
    ),
  ],
};

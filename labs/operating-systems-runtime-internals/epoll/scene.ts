// The lesson's animated scene: its two connections under level-triggered
// reports, edge-triggered reports, and edge-triggered reports that are
// drained, from the tested readiness model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, loop } from './readiness';

const PACKET = 500;
export const RUNS = [
  loop(EXAMPLE, 'level', 1000),
  loop(EXAMPLE, 'edge', 1000),
  loop(EXAMPLE, 'edge', Infinity),
];
const FDS = ['a', 'b'];
const TONES = { a: 'blue', b: 'violet' } as const;
const BIGGEST = 6;
const decks: Deck[] = [
  {
    id: 'a',
    x: 0,
    y: 0,
    cols: BIGGEST,
    label: 'Connection a: unread',
    tone: 'blue',
  },
  {
    id: 'b',
    x: 0,
    y: 2.8,
    cols: 3,
    label: 'Connection b: unread',
    tone: 'violet',
  },
  {
    id: 'handler',
    x: 0,
    y: 6.7,
    cols: BIGGEST + 1,
    label: 'Read by the handlers in this tick',
    tone: 'green',
  },
];

/** Unread and just-read packets, by descriptor, in one tick of a run. */
export function packets(run: number, tick: number, read: boolean) {
  return Object.fromEntries(
    FDS.map((fd) => {
      const sum = (values: number[]) => values.reduce((n, v) => n + v, 0);
      const arrived = sum(EXAMPLE.slice(0, tick + 1).map((t) => t[fd] ?? 0));
      const readAt = (t: number) =>
        RUNS[run]!.ticks[t]!.find((r) => r.fd === fd)?.read ?? 0;
      const before = sum(Array.from({ length: tick }, (_, t) => readAt(t)));
      const now = read ? readAt(tick) : 0;
      return [fd, { first: before, taken: before + now, end: arrived }];
    }),
  );
}
function frame(
  chapter: number,
  tick: number,
  read: boolean,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const state = packets(chapter, tick, read);
  const reported = RUNS[chapter]!.ticks[tick]!.map((r) => r.fd);
  let slot = 0;
  const blocks: Block[] = FDS.flatMap((fd) => {
    const { first, taken, end } = state[fd]!;
    return Array.from({ length: (end - first) / PACKET }, (_, i): Block => {
      const at = first + i * PACKET;
      const inHandler = at < taken;
      return {
        id: `${fd} ${at / PACKET}`,
        deck: inHandler ? 'handler' : fd,
        col: inHandler ? slot++ : i - (taken - first) / PACKET,
        label: fd,
        tone: TONES[fd as 'a' | 'b'],
        state: inHandler ? 'active' : undefined,
      };
    });
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    tags: reported.map((fd) => ({
      id: `${fd} ready`,
      deck: fd,
      col: 0,
      label: 'ready',
    })),
    stats: {
      tick: tick + 1,
      'epoll reports': reported.join(', ') || 'nothing',
      'unread on a': state.a!.end - state.a!.taken,
      'unread on b': state.b!.end - state.b!.taken,
    },
  };
}

export const scene: Scene = {
  title: 'The bytes nobody mentions again',
  note: 'The lesson’s two connections in the tested model. Each cube is 500 bytes. A handler reads at most 1,000 bytes per report, except in the last part.',
  chapters: ['Level-triggered', 'Edge-triggered', 'Edge, and drain'],
  frames: [
    frame(
      0,
      0,
      false,
      'Data arrives on both connections: 3,000 bytes on a, 500 on b. epoll reports both.',
    ),
    frame(
      0,
      0,
      true,
      'Each handler reads up to 1,000 bytes. b is empty now, a is not.',
    ),
    frame(
      0,
      1,
      true,
      'Nothing new arrived. Level-triggered, epoll still reports a, because it still has data.',
    ),
    frame(
      0,
      2,
      true,
      'New data on b, and a is reported once more. Now everything has been read.',
    ),
    frame(
      1,
      0,
      true,
      'The same start, edge-triggered. In the first tick there is no difference.',
      {
        question:
          'a still has 2,000 bytes. Will epoll report it in the next tick?',
        options: ['Yes', 'No'],
        answer: 'No',
        why: 'An edge is a change, and nothing new arrives on a.',
      },
    ),
    frame(
      1,
      1,
      true,
      'Silence. The bytes are there, but epoll only speaks when something new comes in.',
    ),
    frame(1, 2, true, 'b gets new data and a report. For a, still nothing.'),
    frame(
      1,
      3,
      true,
      `The loop could now sleep forever with ${RUNS[1]!.left.a!.toLocaleString('en-US')} bytes of a unread.`,
    ),
    frame(
      2,
      0,
      false,
      'The remedy. Again a and b are reported once, but now the handler reads until EAGAIN.',
    ),
    frame(
      2,
      0,
      true,
      'One report was enough: a is empty, and nothing is left behind.',
    ),
  ],
};

// The lesson's animated scene: the same processes, numbered by the host's
// PID namespace and by the container's, from the tested model.
import type { Block, Deck, Frame, Link, Scene } from '../../../src/lib/scene';
import { EXAMPLE, view, type World } from './view';

const NAMES = EXAMPLE.processes.map((p) => p.name);
const SHORT: Record<string, string> = {
  init: 'init',
  shell: 'sh',
  entrypoint: 'entry',
  worker: 'work',
};
const FIRST_INSIDE = EXAMPLE.processes.findIndex((p) => p.pid === 'box');
const world = (n: number): World => ({
  ...EXAMPLE,
  processes: EXAMPLE.processes.slice(0, n),
});
/** The PIDs two viewers see once `n` processes exist. */
export const seenBy = (n: number, viewer: 'init' | 'entrypoint') =>
  view(world(n), viewer).processes;

function frame(
  chapter: number,
  n: number,
  eyes: 'shell' | 'worker' | null,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const inside = n > FIRST_INSIDE;
  const decks: Deck[] = [
    {
      id: 'host',
      x: 0,
      y: 0,
      cols: NAMES.length,
      label: 'PIDs the host sees',
      names: NAMES.map((p) => SHORT[p]!),
      tone: 'blue',
    },
    ...(inside
      ? [
          {
            id: 'box',
            x: 1,
            y: 3.4,
            cols: 2,
            label: 'PIDs the container sees',
            names: ['entry', 'work'],
            tone: 'violet' as const,
          },
        ]
      : []),
  ];
  const at = (
    deck: string,
    viewer: 'init' | 'entrypoint',
    first: number,
  ): Block[] =>
    seenBy(n, viewer).map(({ name, pid }) => ({
      id: `${name} in ${deck}`,
      deck,
      col: NAMES.indexOf(name) - first,
      label: String(pid),
      tone: NAMES.indexOf(name) >= FIRST_INSIDE ? 'violet' : 'blue',
      state:
        eyes && (eyes === 'shell') !== (deck === 'host')
          ? 'muted'
          : name === NAMES[n - 1] && !eyes
            ? 'active'
            : undefined,
    }));
  const boxed = inside ? at('box', 'entrypoint', FIRST_INSIDE) : [];
  const links: Link[] = boxed.map((b) => ({
    id: `${b.id} is`,
    from: b.id,
    to: b.id.replace('in box', 'in host'),
  }));
  const look = eyes ? view(EXAMPLE, eyes) : null;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [...at('host', 'init', 0), ...boxed],
    links,
    stats: {
      'looking from': eyes ?? '–',
      hostname: look?.hostname ?? '–',
      network: look?.interfaces.join(', ') ?? '–',
    },
  };
}

export const scene: Scene = {
  title: 'One process, two numbers',
  note: 'The lesson’s host and container in the tested model. The number on a cube is a PID. An arrow joins two views of the same process.',
  chapters: ['The host', 'A container starts', 'Who sees what'],
  frames: [
    frame(0, 1, null, 'The host starts its first process. It is PID 1.'),
    frame(0, 2, null, 'A shell follows, with PID 2.', {
      question: 'A container’s entrypoint starts now. Which PID does it get?',
      options: ['1', '3', 'Both'],
      answer: 'Both',
      why: 'It is in the container’s namespace, and visible in the host’s. Each one numbers it.',
    }),
    frame(
      1,
      3,
      null,
      'It is the first process of a new PID namespace, so inside it is 1. For the host, it is simply the next one: 3.',
    ),
    frame(
      1,
      4,
      null,
      'The entrypoint forks a worker: 2 inside, 4 outside. It is one process, not two.',
    ),
    frame(
      2,
      4,
      'shell',
      'From the shell, all four are visible, each under the host’s number.',
    ),
    frame(
      2,
      4,
      'worker',
      'From the worker, the host’s processes do not exist. Its hostname and its network are its own as well.',
    ),
  ],
};

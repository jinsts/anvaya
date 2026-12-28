// The lesson's animated scene: a group's memory in blocks of 10 MiB against
// memory.high and memory.max. What each allocation leads to is the model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, charge, type Event } from './charge';

const UNIT = 10;
const OUTCOME: Record<Event, string> = {
  ok: 'fits',
  reclaimed: 'cache dropped',
  throttled: 'slowed down',
  killed: 'killed',
};
const { limits, steps } = EXAMPLE;
export const run = charge(limits, steps);
const after = (k: number) =>
  k ? run.steps[k - 1]! : { event: 'ok', anon: 0, file: 0 };
const FILES = steps[0]!.mib / UNIT;

/** After `k` steps; with `asking`, the next one has been charged as well. */
function frame(
  chapter: number,
  k: number,
  asking: boolean,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { anon, file, event } = after(k);
  const extra = asking ? steps[k]!.mib : 0;
  const total = anon + extra + file;
  const killed = event === 'killed' && !asking;
  const decks: Deck[] = [
    {
      id: 'group',
      x: 0,
      y: 0,
      cols: 12,
      label: 'Memory of the group',
      tone: 'blue',
    },
    {
      id: 'files',
      x: 0,
      y: 3.8,
      cols: FILES,
      label: 'Files on disk',
      tone: 'amber',
    },
    { id: 'process', x: 7, y: 3.8, cols: 1, label: 'Process', tone: 'violet' },
  ];
  const own = Array.from({ length: (anon + extra) / UNIT }, (_, i): Block => ({
    id: `own ${i}`,
    deck: 'group',
    col: i,
    label: 'own',
    tone: 'blue',
    state: killed ? 'muted' : i * UNIT >= anon ? 'active' : undefined,
  }));
  const cached = Array.from({ length: file / UNIT }, (_, i): Block => ({
    id: `cached ${i}`,
    deck: 'group',
    col: own.length + i,
    label: 'f',
    tone: 'amber',
  }));
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...own,
      ...cached,
      ...Array.from({ length: FILES }, (_, i): Block => ({
        id: `on disk ${i}`,
        deck: 'files',
        col: i,
        label: 'f',
        tone: 'amber',
      })),
      {
        id: 'pawn',
        deck: 'process',
        col: 0,
        label: killed ? '137' : 'P',
        shape: killed ? 'cube' : 'pawn',
        tone: killed ? 'rose' : 'violet',
      },
    ],
    tags: [
      {
        id: 'high',
        deck: 'group',
        col: limits.high / UNIT - 1,
        label: `high ${limits.high}`,
      },
      {
        id: 'max',
        deck: 'group',
        col: limits.max / UNIT - 1,
        label: `max ${limits.max}`,
      },
    ],
    stats: {
      'in use': `${total} MiB`,
      outcome: asking ? 'not settled' : OUTCOME[event as Event],
    },
  };
}

export const scene: Scene = {
  title: 'Files can go, your own data cannot',
  note: 'The tested model. Each cube is 10 MiB: f is page cache, “own” is memory the process filled itself. There is no swap.',
  chapters: ['Room for everything', 'Making room', 'Nothing left to drop'],
  frames: [
    frame(
      0,
      1,
      false,
      'The process reads 50 MiB of files. The kernel keeps them in memory, in case they are needed again.',
    ),
    frame(
      0,
      2,
      false,
      'It allocates 20 MiB of its own. Everything counts towards the limits, but there is room.',
    ),
    frame(1, 2, true, 'Another 20 MiB, and the group is over high.', {
      question: 'What will the kernel do?',
      options: ['Kill the process', 'Drop file pages', 'Refuse the memory'],
      answer: 'Drop file pages',
      why: 'They are still on disk and can be read again. That costs nobody any data.',
    }),
    frame(
      1,
      3,
      false,
      'One block of cache is dropped, and the group is back at 80. The process notices nothing.',
    ),
    frame(1, 3, true, '30 more, and it is over both limits.'),
    frame(
      1,
      4,
      false,
      'Three more blocks of cache go. This is why a job that reads files all day never gets killed.',
    ),
    frame(2, 4, true, '20 more. A single block of cache is left to drop.'),
    frame(
      2,
      5,
      false,
      'It goes, and that is not enough: the group stays over high. The process is slowed down, but it lives.',
    ),
    frame(2, 5, true, 'Another 20, and now the group is over max as well.', {
      question: 'And now?',
      options: ['Slowed down further', 'Killed'],
      answer: 'Killed',
      why: 'Nothing is left to drop, and max is a hard limit.',
    }),
    frame(
      2,
      6,
      false,
      `SIGKILL. No handler runs, no last line is logged. All that remains is the status, ${run.status}.`,
    ),
  ],
};

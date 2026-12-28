// The lesson's animated scene: G1's regions through the example log. Totals,
// kinds and pause times come from the tested model; how the regions divide
// into eden, survivor and old is invented.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, summarize, type PauseKind } from './g1log';

const REGION_MB = 2;
const COLS = 8;
const ROWS = 4;
const SURVIVORS = 4;
const MOSTLY_GARBAGE = 6;
export const pauses = summarize(EXAMPLE).pauses;
export const regions = (mb: number) => Math.ceil(mb / REGION_MB);

interface Region {
  id: string;
  kind: 'E' | 'S' | 'O';
  cell: number;
  /** Marking found little in use here. */
  garbage: boolean;
}
export interface Moment {
  gc: number;
  kind: PauseKind;
  before: Region[];
  after: Region[];
}

/** The heap before and after each pause of the log. */
export function replay(): Moment[] {
  let heap: Region[] = [];
  let made = 0;
  const free = (list: Region[]) =>
    Array.from({ length: COLS * ROWS }, (_, i) => i).filter(
      (cell) => !list.some((r) => r.cell === cell),
    );
  return pauses.map(({ gc, kind, beforeMb, afterMb }) => {
    // The program fills new regions until the pause.
    const room = free(heap);
    const wanted = regions(beforeMb) - heap.length;
    const before = [
      ...heap,
      ...room.slice(0, wanted).map((cell): Region => ({
        id: `region ${made++}`,
        kind: 'E',
        cell,
        garbage: false,
      })),
    ];
    if (kind === 'remark') {
      let left = MOSTLY_GARBAGE;
      heap = before.map((r) =>
        r.kind === 'O' && left-- > 0 ? { ...r, garbage: true } : r,
      );
    } else if (kind === 'cleanup') heap = before;
    else {
      // Evacuation: what is in use is copied into free regions.
      const kept = before.filter(
        (r) => r.kind === 'O' && !(kind === 'mixed' && r.garbage),
      );
      const promoted = regions(afterMb) - SURVIVORS - kept.length;
      const young = [
        ...before.filter((r) => r.kind === 'S'),
        ...before.filter((r) => r.kind === 'E'),
      ];
      const empty = free(before);
      heap = [
        ...kept,
        ...young.slice(0, promoted).map((r, i): Region => ({
          ...r,
          kind: 'O',
          cell: empty.at(-1 - i)!,
        })),
        ...young.slice(promoted, promoted + SURVIVORS).map((r, i): Region => ({
          ...r,
          kind: 'S',
          cell: empty[i]!,
        })),
      ];
    }
    return { gc, kind, before, after: heap };
  });
}
export const moments = replay();
const TONE = { E: 'green', S: 'teal', O: 'amber' } as const;

function frame(
  chapter: number,
  k: number,
  when: 'before' | 'after',
  text: string,
  options: { ask?: Frame['ask']; marking?: boolean } = {},
): Frame {
  const paused = when === 'after';
  const heap = moments[k]![when];
  const earlier = paused ? moments[k]!.before : [];
  const decks: Deck[] = [
    {
      id: 'heap',
      x: 0,
      y: 0,
      cols: COLS,
      rows: ROWS,
      label: 'The heap, 2 MB a region',
      tone: 'blue',
    },
    {
      id: 'program',
      x: 0,
      y: 5.6,
      cols: 4,
      label: 'Your threads',
      tone: 'violet',
    },
    { id: 'collector', x: 6, y: 5.6, cols: 1, label: 'G1', tone: 'rose' },
  ];
  return {
    chapter,
    text,
    ask: options.ask,
    decks,
    blocks: [
      ...heap.map((r): Block => ({
        id: r.id,
        deck: 'heap',
        col: r.cell % COLS,
        row: Math.floor(r.cell / COLS),
        label: r.garbage ? 'O!' : r.kind,
        tone: r.garbage ? 'rose' : TONE[r.kind],
        state: earlier.some((e) => e.id === r.id && e.cell !== r.cell)
          ? 'active'
          : undefined,
      })),
      ...Array.from({ length: 4 }, (_, i): Block => ({
        id: `thread ${i}`,
        deck: 'program',
        col: i,
        shape: 'pawn',
        label: `t${i + 1}`,
        tone: 'violet',
        state: paused ? 'muted' : undefined,
      })),
      {
        id: 'g1',
        deck: 'collector',
        col: 0,
        shape: 'pawn',
        label: 'G1',
        tone: 'rose',
        state: paused || options.marking ? 'active' : 'muted',
      },
    ],
    stats: {
      heap: `${pauses[k]![when === 'before' ? 'beforeMb' : 'afterMb']} MB`,
      program: paused ? `stopped ${pauses[k]!.pauseMs} ms` : 'running',
      'log line': paused ? KIND[moments[k]!.kind] : '–',
    },
  };
}
const KIND: Record<PauseKind, string> = {
  young: 'Young (Normal)',
  'concurrent-start': 'Young (Concurrent Start)',
  remark: 'Remark',
  cleanup: 'Cleanup',
  'prepare-mixed': 'Young (Prepare Mixed)',
  mixed: 'Young (Mixed)',
  full: 'Full',
};
const at = (kind: PauseKind) => moments.findIndex((m) => m.kind === kind);

export const scene: Scene = {
  title: 'A whole G1 cycle, region by region',
  note: 'An illustrative log read by the tested model: heap sizes and pause times are the log’s. How the regions divide into E (eden, new), S (survivor) and O (old) is invented; O! is old and mostly garbage.',
  chapters: ['Young collections', 'Marking', 'Mixed collection'],
  frames: [
    frame(
      0,
      0,
      'before',
      'Every request makes new objects, and they fill new regions, one after the other.',
      {
        ask: {
          question:
            'G1 will now stop the program and collect. What does it copy?',
          options: ['The garbage', 'What is still in use'],
          answer: 'What is still in use',
          why: 'Most new objects are dead already. Copying the few that are not leaves the rest free as a whole.',
        },
      },
    ),
    frame(
      0,
      0,
      'after',
      'The program stands still. The few live objects are copied into empty regions, and all the eden regions are free.',
    ),
    frame(
      0,
      1,
      'before',
      'The program runs on and fills new regions. The survivors stay where they are.',
    ),
    frame(
      0,
      1,
      'after',
      'The next pause. What survives again is moved to old regions. The old part only ever grows this way.',
    ),
    frame(
      1,
      at('concurrent-start'),
      'after',
      'Old regions now fill much of the heap. This pause is a young collection too, and it also starts marking.',
    ),
    frame(
      1,
      at('remark'),
      'before',
      'Marking runs beside the program: G1 follows pointers through the old regions while requests go on.',
      { marking: true },
    ),
    frame(
      1,
      at('remark'),
      'after',
      'Remark is a short pause that finishes the marking. Now G1 knows which old regions hold mostly garbage.',
      {
        ask: {
          question: 'When will those regions be emptied?',
          options: ['Now, in this pause', 'In later young pauses'],
          answer: 'In later young pauses',
          why: 'They still hold a few live objects, and copying takes time.',
        },
      },
    ),
    frame(
      2,
      at('prepare-mixed'),
      'before',
      'After a tiny Cleanup pause the program runs on, and fills eden as always.',
    ),
    frame(
      2,
      at('prepare-mixed'),
      'after',
      'One more young collection, Prepare Mixed. The garbage in the old regions is still there.',
    ),
    frame(2, at('mixed'), 'before', 'Eden fills again.'),
    frame(
      2,
      at('mixed'),
      'after',
      'The mixed collection: eden and the marked old regions go in one pause. It is the longest of the log, and the old part has shrunk.',
    ),
  ],
};

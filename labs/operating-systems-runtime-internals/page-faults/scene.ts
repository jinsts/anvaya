// The lesson's animated scene: every event of its worked example, from the
// tested model. An arrow runs from a page to the frame it maps.
import type { Block, Deck, Frame, Link, Scene } from '../../../src/lib/scene';
import { EXAMPLE, trace } from './faults';

export const steps = trace(EXAMPLE);
const PAGES = 3;
const NEW_FRAMES = Math.max(
  ...steps.flatMap((s) =>
    Object.values(s.mappings).flatMap((p) => p.map((m) => m.frame)),
  ),
);
const FILE = NEW_FRAMES + 1;
const NAMES = Array.from({ length: PAGES }, (_, i) => String(i));

/** The state after event `k`; −1 is a process that touched nothing. */
function draw(k: number, fileChapter: boolean) {
  const mappings = steps[k]?.mappings ?? { P1: [] };
  const event = steps[k]?.event;
  const count = new Map<number, number>();
  for (const pages of Object.values(mappings))
    for (const { frame } of pages)
      count.set(frame, (count.get(frame) ?? 0) + 1);
  const readers = steps
    .slice(0, k + 1)
    .flatMap((s) => (s.event.op === 'read-file' ? [s.event.process] : []));
  const decks: Deck[] = [
    ...Object.keys(mappings).map((name): Deck => ({
      id: name,
      x: 0,
      y: name === 'P1' ? 0 : 5.8,
      cols: PAGES + (fileChapter ? 1 : 0),
      label: `${name}’s pages`,
      names: fileChapter ? [...NAMES, 'file'] : NAMES,
      tone: name === 'P1' ? 'blue' : 'violet',
    })),
    {
      id: 'ram',
      x: 0,
      y: 2.9,
      cols: NEW_FRAMES + (fileChapter ? 2 : 1),
      label: 'Frames in RAM',
      names: [
        'zero',
        ...Array.from({ length: NEW_FRAMES }, (_, i) => String(i + 1)),
        ...(fileChapter ? ['cache'] : []),
      ],
      tone: 'teal',
    },
    ...(fileChapter
      ? [
          {
            id: 'disk',
            x: 7.4,
            y: 2.9,
            cols: 1,
            label: 'Disk',
            tone: 'rose' as const,
          },
        ]
      : []),
  ];
  const acting = event && 'process' in event ? event.process : undefined;
  const page = event && 'page' in event ? event.page : undefined;
  const faulted = steps[k]?.kind !== 'none';
  const blocks: Block[] = [
    {
      id: 'frame 0',
      deck: 'ram',
      col: 0,
      label: '0',
      tone: 'green',
      state: count.has(0) ? undefined : 'muted',
    },
  ];
  const links: Link[] = [];
  for (const frame of [...count.keys()].filter((f) => f !== 0))
    blocks.push({
      id: `frame ${frame}`,
      deck: 'ram',
      col: frame,
      label: `f${frame}`,
      tone: count.get(frame)! > 1 ? 'amber' : 'teal',
    });
  for (const [name, pages] of Object.entries(mappings))
    for (const m of pages) {
      const id = `${name} page ${m.page}`;
      blocks.push({
        id,
        deck: name,
        col: m.page,
        label: m.writable ? 'rw' : 'r',
        tone: m.writable ? 'blue' : 'amber',
        state:
          event?.op !== 'read-file' && acting === name && page === m.page
            ? 'active'
            : undefined,
      });
      links.push({
        id: `${name} maps ${m.page}`,
        from: id,
        to: `frame ${m.frame}`,
      });
    }
  if (fileChapter) {
    blocks.push({
      id: 'on disk',
      deck: 'disk',
      col: 0,
      label: 'F',
      tone: 'rose',
    });
    if (readers.length > 0)
      blocks.push({
        id: 'cached',
        deck: 'ram',
        col: FILE,
        label: 'F',
        tone: 'rose',
        state: steps[k]!.kind === 'read from disk' ? 'active' : undefined,
      });
    for (const name of readers) {
      blocks.push({
        id: `${name} file`,
        deck: name,
        col: PAGES,
        label: 'F',
        tone: 'rose',
        state: name === acting ? 'active' : undefined,
      });
      links.push({
        id: `${name} maps file`,
        from: `${name} file`,
        to: 'cached',
      });
    }
  }
  const kinds = steps.slice(0, k + 1).map((s) => s.kind);
  return {
    decks,
    blocks,
    links,
    stats: {
      'minor faults': kinds.filter(
        (x) => x !== 'none' && x !== 'read from disk',
      ).length,
      'major faults': kinds.filter((x) => x === 'read from disk').length,
      'this step': k < 0 ? '–' : faulted ? steps[k]!.kind : 'no fault',
    },
  };
}
const frame = (
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame => ({ chapter, text, ...draw(k, chapter === 3), ask });

export const scene: Scene = {
  title: 'Pages get a frame when they are used',
  note: 'The worked example, run by the tested model. rw is a writable page, r a read-only one; amber marks pages and frames that cannot be written in place.',
  chapters: ['First use', 'Fork', 'Writes after the fork', 'A file page'],
  frames: [
    frame(
      0,
      -1,
      'P1 has just asked for three pages. It has addresses, but no memory yet: no page has a frame.',
    ),
    frame(
      0,
      0,
      'P1 writes page 0. That faults, and the kernel hands out frame 1.',
    ),
    frame(
      0,
      1,
      'The same for page 1. Each first write costs one fault and one frame.',
    ),
    frame(
      0,
      2,
      'Page 2 is only read. All unread memory reads as zero, so the kernel maps one shared page of zeros, read-only.',
      {
        question: 'P1 now forks P2. How many frames are copied?',
        options: ['None', '2', '3'],
        answer: 'None',
        why: 'fork copies the page tables, not the memory they point to.',
      },
    ),
    frame(
      1,
      3,
      'P2 maps the same frames. Every page is now read-only, in both processes: that is what will catch the next write.',
    ),
    frame(
      1,
      4,
      'P2 reads page 0. The mapping allows that, so there is no fault at all.',
    ),
    frame(
      2,
      5,
      'P2 writes page 0 and faults. P1 still maps frame 1, so P2 gets a copy, frame 3, and may write it.',
      {
        question: 'P1 now writes page 0 too. What does the kernel do?',
        options: ['Copy frame 1 as well', 'Let P1 keep frame 1'],
        answer: 'Let P1 keep frame 1',
        why: 'Nobody else maps it any more, so a copy would be wasted.',
      },
    ),
    frame(
      2,
      6,
      'P1 faults, but it is the last user of frame 1. The kernel only makes it writable again.',
    ),
    frame(
      2,
      7,
      'P1 writes page 2, the zero page, and gets a fresh frame. Page 1 is still shared: nobody has written it.',
    ),
    frame(
      3,
      8,
      'P1 reads a mapped file. Its page is not in memory, so the kernel must read the disk: a major fault.',
      {
        question: 'P2 reads the same file page next. Which fault does it take?',
        options: ['None', 'Minor', 'Major'],
        answer: 'Minor',
        why: 'The page is already in the page cache; it only has to be mapped.',
      },
    ),
    frame(
      3,
      9,
      'P2 faults too, but finds the page in the cache. A minor fault: no disk, only a new mapping.',
    ),
  ],
};

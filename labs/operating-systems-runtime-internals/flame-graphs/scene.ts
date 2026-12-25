// The lesson's animated scene: ten stack samples in the order they were
// taken, sorted, and merged into a flame graph by the tested model.
import type { Block, Deck, Frame, Scene, Tone } from '../../../src/lib/scene';
import { flame, hottest, type Folded } from './fold';

/** Ten samples of the lesson's handler, in time order (illustrative). */
export const SAMPLES = [
  'main;handle;parse',
  'main;handle;render;escape',
  'main;handle;render',
  'main;handle;render;escape',
  'main;gc',
  'main;handle;render;escape',
  'main;handle;parse',
  'main;handle;log',
  'main;handle;render;escape',
  'main',
];
const LOOK: Record<string, { label: string; tone: Tone }> = {
  main: { label: 'main', tone: 'blue' },
  handle: { label: 'hnd', tone: 'teal' },
  parse: { label: 'prs', tone: 'green' },
  render: { label: 'rnd', tone: 'violet' },
  escape: { label: 'esc', tone: 'rose' },
  log: { label: 'log', tone: 'green' },
  gc: { label: 'gc', tone: 'amber' },
};
const folded: Folded[] = [...new Set(SAMPLES)].map((stack) => ({
  stack,
  count: SAMPLES.filter((s) => s === stack).length,
}));
export const graph = flame(folded);
export const hot = hottest(folded);
/** Where each sample stands once equal frames are side by side. */
export const PLACE = (() => {
  // A stack's column range is that of its leaf's own part, after its callees.
  const place = new Map<number, number>();
  for (const { stack } of folded) {
    const frames = stack.split(';');
    let from = 0;
    let to = graph.total;
    frames.forEach((name, depth) => {
      const r = graph.rects.find(
        (x) =>
          x.depth === depth &&
          x.name === name &&
          x.start >= from &&
          x.start < to,
      )!;
      from = r.start;
      to = r.start + r.width;
    });
    const leaf = graph.rects.find(
      (r) =>
        r.depth === frames.length - 1 &&
        r.name === frames.at(-1) &&
        r.start === from,
    )!;
    SAMPLES.forEach((s, i) => {
      if (s === stack)
        place.set(
          i,
          to -
            leaf.self +
            SAMPLES.slice(0, i).filter((x) => x === stack).length,
        );
    });
  }
  return place;
})();

const count = (name: string) =>
  SAMPLES.filter((s) => s.split(';').includes(name)).length;
const self = (name: string) =>
  SAMPLES.filter((s) => s.split(';').at(-1) === name).length;

function frame(
  chapter: number,
  taken: number,
  sorted: boolean,
  focus: string | null,
  top: boolean,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const decks: Deck[] = [
    {
      id: 'samples',
      x: 0,
      y: 0,
      cols: SAMPLES.length,
      label: sorted
        ? 'Sorted by name: a flame graph'
        : 'Samples, in the order taken',
      names: sorted ? undefined : SAMPLES.map((_, i) => String(i + 1)),
      tone: 'blue',
    },
  ];
  const blocks = SAMPLES.slice(0, taken).flatMap((stack, i) => {
    const frames = stack.split(';');
    return frames.map((name, z): Block => {
      const lit = top ? z === frames.length - 1 : name === focus;
      return {
        id: `sample ${i} ${z}`,
        deck: 'samples',
        col: sorted ? PLACE.get(i)! : i,
        z,
        ...LOOK[name]!,
        state: focus || top ? (lit ? 'active' : 'muted') : undefined,
      };
    });
  });
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      samples: taken,
      frame: focus ?? '–',
      'on the stack': focus ? `${count(focus) * 10}%` : '–',
      'on top': focus ? `${self(focus) * 10}%` : '–',
    },
  };
}

export const scene: Scene = {
  title: 'Ten glances become a picture',
  note: 'Ten invented samples of the lesson’s handler, merged by the tested model. Each column is one stack, the caller at the bottom. hnd is handle, prs parse, rnd render, esc escape.',
  chapters: ['Take samples', 'Sort them', 'Read it'],
  frames: [
    frame(
      0,
      1,
      false,
      null,
      false,
      'The profiler looks once. main called handle, and handle called parse, which is running.',
    ),
    frame(
      0,
      4,
      false,
      null,
      false,
      'It looks again and again, at fixed intervals. Each time it writes down the whole stack.',
    ),
    frame(
      0,
      10,
      false,
      null,
      false,
      'Ten samples. The columns stand in the order they were taken, and that is hard to read.',
    ),
    frame(
      1,
      10,
      true,
      null,
      false,
      'Sort them, so that equal frames stand side by side. Left to right is no longer time.',
    ),
    frame(
      2,
      10,
      true,
      'handle',
      false,
      'handle is wide: it was on the stack in most samples.',
      {
        question: 'Is handle the function to make faster?',
        options: ['Yes, it is the widest', 'No'],
        answer: 'No',
        why: 'Something else stands on top of it in every sample. handle itself was never running.',
      },
    ),
    frame(
      2,
      10,
      true,
      null,
      true,
      'What counts is the top of each column. That is where the CPU was.',
    ),
    frame(
      2,
      10,
      true,
      hot[0]!.name,
      false,
      `${hot[0]!.name} is on top most often, in ${hot[0]!.self} of 10 samples. Start there.`,
    ),
  ],
};

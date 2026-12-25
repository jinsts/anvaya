// The lesson's animated scene: its lifetime story, replayed by the tested
// trace. Frames, handles and which objects are live come from the snapshots.
import type { Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  STORY,
  STORY_STACK_LIMIT,
  traceLifetimes,
  type LifetimeEvent,
} from './trace';

const decks: Deck[] = [
  {
    id: 'stack',
    x: 0,
    y: 0,
    cols: 2,
    label: 'Call stack, newest right',
    tone: 'blue',
  },
  { id: 'heap', x: 0.5, y: 3.4, cols: 1, label: 'Heap', tone: 'amber' },
];
const lines: [string, string][] = [
  ['', 'makeBuffer() {'],
  ['allocate', '  buf = malloc(128);'],
  ['return', '  return buf;'],
  ['', '}'],
  ['main', 'main() {'],
  ['makeBuffer', '  data = makeBuffer();'],
  ['free', '  free(data);'],
  ['clear', '  data = NULL;'],
  ['end', '}'],
];
const line = (event: LifetimeEvent) =>
  event.kind === 'call'
    ? event.frame
    : event.kind === 'return' && !event.value
      ? 'end'
      : event.kind;
const chapterOf = (i: number) => (i < 3 ? 0 : i < 4 ? 1 : 2);

const snapshots = traceLifetimes(
  STORY.map((step) => step.event),
  STORY_STACK_LIMIT,
);
const frames: Frame[] = STORY.map((step, i) => {
  const state = snapshots[i + 1]!;
  const question = STORY[i + 1]?.question;
  return {
    chapter: chapterOf(i),
    text: step.says,
    at: [line(step.event)],
    decks,
    blocks: [
      ...state.frames.map((frame, col) => ({
        id: `frame ${frame.name}`,
        deck: 'stack',
        col,
        label: frame.name,
        tone: col ? ('violet' as const) : ('blue' as const),
        state:
          col === state.frames.length - 1 ? ('active' as const) : undefined,
      })),
      ...state.heap.map((object) => ({
        id: `object ${object.id}`,
        deck: 'heap',
        col: 0,
        label: object.live ? `${object.bytes} B` : 'freed',
        tone: 'amber' as const,
        state: object.live ? undefined : ('muted' as const),
      })),
    ],
    tags: state.frames.flatMap((frame, col) =>
      frame.locals
        .filter((local) => local.ref === null)
        .map((local) => ({
          id: `empty ${frame.name}`,
          deck: 'stack',
          col,
          label: `${local.name}: empty`,
        })),
    ),
    links: state.frames.flatMap((frame) =>
      frame.locals
        .filter((local) => local.ref !== null)
        .map((local) => ({
          id: `handle ${frame.name}`,
          from: `frame ${frame.name}`,
          to: `object ${local.ref}`,
          label: state.heap.find((o) => o.id === local.ref)!.live
            ? local.name
            : 'dangling',
        })),
    ),
    stats: { 'stack bytes': state.stackBytes, 'heap bytes': state.heapBytes },
    ask: question && {
      question: question.prompt,
      options: question.options,
      answer: question.options[question.answer]!,
      why: question.why,
    },
  };
});

export const scene: Scene = {
  title: 'A buffer outlives the call that made it',
  note: 'The lesson’s lifetime model. Frame sizes are illustrative, and handles are model numbers, not addresses.',
  chapters: ['Allocate', 'Return', 'Free'],
  listings: [{ title: 'The same story as illustrative C', lines }],
  frames,
};

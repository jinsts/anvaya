// The lesson's animated scene: which operations of two goroutines are
// ordered. Edges and races are found by the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLES, races, syncs, type Op } from './hb';

export const CASES: { trace: Op[]; cap: number }[] = [
  { trace: EXAMPLES.sendFirst, cap: 10 },
  { trace: EXAMPLES.recvFirst, cap: 0 },
  { trace: EXAMPLES.recvFirst, cap: 1 },
];
export const verdicts = CASES.map(({ trace, cap }) => races(trace, { c: cap }));
const LABEL: Record<Op['op'], string> = {
  go: 'go',
  write: 'a=',
  read: 'a?',
  send: 'c←',
  recv: '←c',
  close: 'cl',
  lock: 'lck',
  unlock: 'unl',
};
const LANE = ['main', 'f'];

/** The first `k` operations, with `edges` once the channel is considered. */
function frame(
  chapter: number,
  k: number,
  edges: boolean,
  text: string,
  options: { ask?: Frame['ask']; verdict?: boolean } = {},
): Frame {
  const { trace, cap } = CASES[chapter]!;
  const all = syncs(trace, { c: cap }).syncs;
  const racing = options.verdict ? verdicts[chapter]!.flat() : [];
  const label = (op: Op, i: number) => `${LABEL[op.op]} at ${i}`;
  const decks: Deck[] = LANE.map((id, g) => ({
    id,
    x: 0,
    y: g * 4,
    cols: trace.length,
    label: id === 'main' ? 'main' : 'f, the worker',
    tone: g ? 'violet' : 'blue',
  }));
  const within = trace.flatMap((op, i) => {
    const before = trace.slice(0, i).findLastIndex((o) => o.g === op.g);
    return before < 0 ? [] : [{ from: before, to: i }];
  });
  const shown = [
    ...within,
    ...all.filter((s) => edges || trace[s.from]!.op === 'go'),
  ].filter((e) => Math.max(e.from, e.to) < k);
  return {
    chapter,
    text,
    ask: options.ask,
    decks,
    blocks: trace.slice(0, k).map((op, i): Block => ({
      id: label(op, i),
      deck: LANE[op.g]!,
      col: i,
      label: LABEL[op.op],
      tone: racing.includes(i)
        ? 'rose'
        : op.op === 'write' || op.op === 'read'
          ? 'amber'
          : op.g
            ? 'violet'
            : 'blue',
      state: racing.includes(i)
        ? 'active'
        : i === k - 1 && !options.verdict
          ? 'active'
          : undefined,
    })),
    links: shown.map(({ from, to }) => ({
      id: `${from} before ${to}`,
      from: label(trace[from]!, from),
      to: label(trace[to]!, to),
    })),
    stats: {
      channel: cap ? `capacity ${cap}` : 'unbuffered',
      verdict: options.verdict
        ? verdicts[chapter]!.length
          ? 'race'
          : 'no race'
        : '–',
    },
  };
}

export const scene: Scene = {
  title: 'Follow the arrows from the write to the read',
  note: 'Executions of the memory model’s example, ordered by the tested model. a= writes a, a? reads it, c← sends, ←c receives. An arrow means “happens before”.',
  chapters: ['f sends', 'f receives, unbuffered', 'f receives, capacity 1'],
  frames: [
    frame(
      0,
      2,
      false,
      'main starts f, and f writes a. The go statement happens before everything f does.',
    ),
    frame(
      0,
      4,
      false,
      'f sends on c, and main receives. Within one goroutine, each operation comes before the next.',
    ),
    frame(
      0,
      4,
      true,
      'Between the two, the channel makes the order: a send happens before its receive completes.',
    ),
    frame(
      0,
      5,
      true,
      'Now main reads a. From the write, arrows lead through the channel to the read, so it must see the write.',
      { verdict: true },
    ),
    frame(
      1,
      5,
      false,
      'Send and receive change places: f receives and main sends. The channel has no buffer.',
      {
        ask: {
          question: 'Does an order still lead from the write to the read?',
          options: ['Yes', 'No'],
          answer: 'Yes',
          why: 'Without a buffer, a send completes only after the receive.',
        },
      },
    ),
    frame(
      1,
      5,
      true,
      'With no buffer, there are arrows both ways: the receive also happens before the send completes. The write reaches the read.',
      { verdict: true },
    ),
    frame(
      2,
      5,
      false,
      'The same program again. Only the channel changed: it has room for one value.',
      {
        ask: {
          question:
            'main can send without waiting now. Is the read still safe?',
          options: ['Yes', 'No, it is a race'],
          answer: 'No, it is a race',
          why: 'The value goes into the buffer, and nobody has to have received it.',
        },
      },
    ),
    frame(
      2,
      5,
      true,
      'The only arrow runs from the send to the receive. From the write, no path leads to the read: they race.',
      { verdict: true },
    ),
  ],
};

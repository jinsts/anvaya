// The lesson's animated scene: the first ten rounds of the recorded timings,
// stacked by speed. Medians and the pairing share are the tested summaries.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { shareFaster, summarize } from './stats';

export const ROUNDS = 10;
const BIN = 5; // hundredths of a nanosecond
interface Record {
  state: 'warm' | 'cold';
  round: number;
  nsPerElement: number;
}

export function timingScene(json: string): Scene {
  const { records } = JSON.parse(json) as { records: Record[] };
  const runs = records.filter((r) => r.round < ROUNDS);
  const ns = (state: Record['state'], upto = ROUNDS) =>
    runs
      .filter((r) => r.state === state && r.round < upto)
      .map((r) => r.nsPerElement);
  const bin = (value: number) => Math.floor((value * 100) / BIN);
  const bins = runs.map((r) => bin(r.nsPerElement));
  const [low, high] = [Math.min(...bins), Math.max(...bins)];
  const decks: Deck[] = [
    {
      id: 'speed',
      x: 0,
      y: 0,
      cols: high - low + 1,
      label: 'ns per element',
      names: Array.from({ length: high - low + 1 }, (_, i) =>
        (((low + i) * BIN) / 100).toFixed(2),
      ),
      tone: 'blue',
    },
  ];
  const at = (state: Record['state'], round: number) =>
    runs.find((r) => r.state === state && r.round === round)!.nsPerElement;
  const show = (value: number) => value.toFixed(2);
  const frame = (
    chapter: number,
    shown: readonly Record[],
    text: string,
    ask?: Frame['ask'],
    medians = false,
  ): Frame => {
    const height = new Map<number, number>();
    const blocks = shown.map((r, i): Block => {
      const col = bin(r.nsPerElement) - low;
      const z = height.get(col) ?? 0;
      height.set(col, z + 1);
      return {
        id: `${r.state} ${r.round}`,
        deck: 'speed',
        col,
        z,
        label: r.state === 'warm' ? 'W' : 'C',
        tone: r.state === 'warm' ? 'teal' : 'amber',
        state: i === shown.length - 1 && !medians ? 'active' : undefined,
      };
    });
    const count = (state: Record['state']) =>
      shown.filter((r) => r.state === state).length;
    const [warm, cold] = [summarize(ns('warm')), summarize(ns('cold'))];
    return {
      chapter,
      text,
      decks,
      blocks,
      stats: {
        'warm runs': count('warm'),
        'cold runs': count('cold'),
        'warm median': medians ? show(warm.median) : '–',
        'cold median': medians ? show(cold.median) : '–',
      },
      ask,
    };
  };
  const round = (r: number) => {
    const both = runs.filter((x) => x.round === r);
    return [...both].sort((a) => (a.state === 'warm' ? -1 : 1));
  };
  const upTo = (r: number) =>
    Array.from({ length: r }, (_, i) => round(i)).flat();
  // The first round after the opening one in which the cold run won.
  const odd = Array.from({ length: ROUNDS }, (_, r) => r).find(
    (r) => at('cold', r) < at('warm', r),
  );
  const wrongWay = ns('cold').filter((c) => ns('warm').some((w) => c < w));
  const share = shareFaster(ns('warm'), ns('cold'));
  const start = round(0);
  const oddText =
    odd === undefined
      ? `Some cold runs beat some warm ones: ${wrongWay.length} of the ${ROUNDS} cold runs were faster than at least one warm run.`
      : `In round ${odd + 1} the cold run even won: ${show(at('cold', odd))} against ${show(at('warm', odd))}. Measured only here, the answer would have been the opposite.`;
  return {
    title: 'What one timing hides',
    note: `The first ${ROUNDS} rounds of the lesson’s recorded timings, on one machine. W is a warm cache, C a cold one; each column covers 0.05 ns.`,
    chapters: ['One round', 'Ten rounds', 'Summarize'],
    frames: [
      frame(
        0,
        start.slice(0, 1),
        `One warm run: ${show(at('warm', 0))} ns per element. Is that fast? One number cannot say.`,
      ),
      frame(
        0,
        start,
        `One cold run: ${show(at('cold', 0))} ns. It looks as if a cold cache costs ${Math.round((at('cold', 0) / at('warm', 0) - 1) * 100)}% more.`,
        {
          question:
            'If you run both again and again, will every cold run be slower than every warm run?',
          options: ['Yes', 'No, they will overlap'],
          answer: wrongWay.length ? 'No, they will overlap' : 'Yes',
          why: 'Each run also carries its own circumstances: other processes, the clock frequency, the state of the machine.',
        },
      ),
      frame(
        1,
        upTo(4),
        'After four rounds, the same code on the same data already spreads over several columns.',
      ),
      frame(1, upTo(ROUNDS), oddText),
      frame(
        2,
        upTo(ROUNDS),
        `The medians still separate: ${show(summarize(ns('warm')).median)} warm and ${show(summarize(ns('cold')).median)} cold. That is a statement about the runs, not about one of them.`,
        undefined,
        true,
      ),
      frame(
        2,
        runs,
        `Pair any warm run with any cold one, and warm wins ${Math.round(share * 100)}% of the time. Report the spread together with the median.`,
        undefined,
        true,
      ),
    ],
  };
}

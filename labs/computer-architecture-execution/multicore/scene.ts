// The lesson's animated scene: two threads increment one counter. The order of
// steps is an interleaving the tested model found; the replay computes values.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { lostUpdate } from './models';

const START = 7;
const decks: Deck[] = [
  { id: 'A', x: 0, y: 0, cols: 1, label: 'Thread A', tone: 'blue' },
  { id: 'B', x: 3, y: 0, cols: 1, label: 'Thread B', tone: 'violet' },
  { id: 'memory', x: 1.5, y: 2.8, cols: 1, label: 'counter', tone: 'teal' },
];
const plain = lostUpdate(false);
const atomic = lostUpdate(true);
const lost = plain.find((o) => o.final === START + 1)!;
const all = plain.reduce((n, o) => n + o.executions, 0);
const other = (t: string) => (t === 'A' ? 'B' : 'A');

function replay(steps: readonly string[], chapter: number): Frame[] {
  let counter = START;
  const register: Record<string, number> = {};
  const frame = (
    text: string,
    links: Frame['links'] = [],
    touched?: string,
    at?: string,
  ): Frame => ({
    chapter,
    text,
    at: at ? [at] : undefined,
    decks,
    blocks: [
      {
        id: `counter ${chapter}`,
        deck: 'memory',
        col: 0,
        label: String(counter),
        tone: 'teal',
        state: touched === 'memory' ? 'active' : undefined,
      },
      ...Object.entries(register).map(([thread, value]): Block => ({
        id: `register ${chapter} ${thread}`,
        deck: thread,
        col: 0,
        label: String(value),
        tone: thread === 'A' ? 'blue' : 'violet',
        state: touched === thread ? 'active' : undefined,
      })),
    ],
    links,
  });
  const frames: Frame[] = [];
  const stored: string[] = [];
  for (const step of steps) {
    const [thread, kind] = step.split(' ') as [string, string];
    const reg = `register ${chapter} ${thread}`;
    const memory = `counter ${chapter}`;
    if (kind === 'load') {
      register[thread] = counter;
      const both = other(thread) in register;
      frames.push(
        frame(
          both
            ? `Thread ${thread} loads the counter too. ${other(thread)} has not stored yet, so ${thread} also gets ${counter}.`
            : `Thread ${thread} loads the counter into a register: ${counter}.`,
          [{ id: 'load', from: memory, to: reg }],
          thread,
          kind,
        ),
      );
    } else if (kind === 'add') {
      register[thread]! += 1;
      frames.push(
        frame(
          stored.length
            ? `Thread ${thread} adds 1 to its old copy: ${register[thread]}. It never sees what ${other(thread)} stored.`
            : `Thread ${thread} adds 1 in its register: ${register[thread]}. Memory still holds ${counter}.`,
          [],
          thread,
          kind,
        ),
      );
    } else if (kind === 'store') {
      counter = register[thread]!;
      stored.push(thread);
      frames.push(
        frame(
          stored.length === 2
            ? `Thread ${thread} stores ${counter} over ${other(thread)}’s ${counter}. Two increments, and the counter went up by one.`
            : `Thread ${thread} stores ${counter}.`,
          [{ id: 'store', from: reg, to: memory }],
          'memory',
          kind,
        ),
      );
    } else {
      const old = counter++;
      delete register[other(thread)];
      register[thread] = counter;
      frames.push(
        frame(
          `Thread ${thread} loads, adds and stores in one step: ${old} becomes ${counter}. Nothing can run in between.`,
          [{ id: 'atomic', from: reg, to: memory }],
          'memory',
          kind,
        ),
      );
    }
  }
  return frames;
}

const start = (chapter: number, text: string): Frame => ({
  chapter,
  text,
  at: chapter ? ['fetch_add'] : undefined,
  decks,
  blocks: [
    {
      id: `counter ${chapter}`,
      deck: 'memory',
      col: 0,
      label: String(START),
      tone: 'teal',
    },
  ],
});
const losing = replay(lost.example, 0);
const firstStore = lost.example.findIndex((s) => s.endsWith('store'));
losing[firstStore - 1]!.ask = {
  question: 'Both threads will add 1. What will the counter hold at the end?',
  options: [String(START + 1), String(START + 2)],
  answer: String(lost.final),
  why: 'Both registers started from the same value, so both threads store the same result.',
};

export const scene: Scene = {
  title: 'Two increments, one lost',
  note: 'A model of the steps, not of what a compiler must emit. The order shown is one the tested model found.',
  chapters: ['Load, add, store', 'Atomic'],
  listings: [
    {
      title: 'counter++ in three steps',
      lines: [
        ['load', 'r = counter;'],
        ['add', 'r = r + 1;'],
        ['store', 'counter = r;'],
      ],
    },
    {
      title: 'One indivisible step',
      lines: [['fetch_add', '__atomic_fetch_add(&counter, 1, …);']],
    },
  ],
  frames: [
    start(0, `The counter holds ${START}, and two threads each add 1 to it.`),
    ...losing,
    start(
      1,
      `${lost.executions} of the ${all} possible orders lose an update like this. Start again at ${START}, now with an atomic add.`,
    ),
    ...replay(atomic[0]!.example, 1),
  ].map((frame, i, frames) =>
    i === frames.length - 1
      ? {
          ...frame,
          text: `${frame.text.split('. ')[0]}. Whichever thread goes first, the result is ${atomic[0]!.final}.`,
        }
      : frame,
  ),
};

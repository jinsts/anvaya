// The lesson's animated scene: one method moves from the interpreter to
// compiled code, and back. Tiers and costs are the tested model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, warmUp, type Policy, type Tier } from './tiers';

export const CALLS = 2000;
export const DEOPT = 1800;
const CELL = 100;
const BAR = 50;
export const POLICIES: Policy[] = [
  EXAMPLE,
  { ...EXAMPLE, deoptAfter: [DEOPT] },
  { ...EXAMPLE, interpretOnly: true },
];
const TIERS: Record<
  Tier,
  { deck: string; label: string; tone: Block['tone'] }
> = {
  0: { deck: 'bytecode', label: 'int', tone: 'amber' },
  3: { deck: 'tier 3', label: 't3', tone: 'violet' },
  4: { deck: 'tier 4', label: 't4', tone: 'green' },
};
/** The tier that runs call number `call`. */
export const tierOf = (policy: Policy, call: number): Tier =>
  warmUp(CALLS + 1, policy).segments.find(
    (s) => s.first <= call && call <= s.last,
  )!.tier;
/** Time for the first `calls` calls, in µs. */
export const spent = (policy: Policy, calls: number) =>
  warmUp(calls, policy).cost / 1000;

function frame(
  chapter: number,
  calls: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const policy = POLICIES[chapter]!;
  const next = tierOf(policy, calls + 1);
  const seen = ([3, 4] as const).filter(
    (t) => calls >= (t === 3 ? policy.tier3At : policy.tier4At),
  );
  const compiled = policy.interpretOnly ? [] : seen;
  const decks: Deck[] = [
    {
      id: 'bytecode',
      x: 0,
      y: 0,
      cols: 2,
      label: 'Interpreter',
      tone: 'amber',
    },
    { id: 'tier 3', x: 3.6, y: 0, cols: 2, label: 'Tier 3', tone: 'violet' },
    { id: 'tier 4', x: 7.2, y: 0, cols: 2, label: 'Tier 4', tone: 'green' },
    {
      id: 'calls',
      x: 0,
      y: 3,
      cols: 10,
      rows: 2,
      label: `Calls, ${CELL} a cube`,
      tone: 'blue',
    },
    {
      id: 'time',
      x: 0,
      y: 6.7,
      cols: 14,
      label: `Time, ${BAR} µs a cube`,
      tone: 'rose',
    },
  ];
  const blocks: Block[] = [
    {
      id: 'bytecode of score',
      deck: 'bytecode',
      col: 0,
      label: 'bc',
      tone: 'amber',
    },
    ...compiled.map((t): Block => ({
      id: `code of tier ${t}`,
      deck: TIERS[t].deck,
      col: 0,
      label: 'asm',
      tone: TIERS[t].tone,
      state: next === t ? undefined : 'muted',
    })),
    {
      id: 'caller',
      deck: TIERS[next].deck,
      col: 1,
      shape: 'pawn',
      label: '',
      tone: 'blue',
      state: 'active',
    },
    ...Array.from({ length: calls / CELL }, (_, i): Block => {
      const { label, tone } = TIERS[tierOf(policy, (i + 1) * CELL)];
      return {
        id: `calls ${i}`,
        deck: 'calls',
        col: i % 10,
        row: Math.floor(i / 10),
        label,
        tone,
      };
    }),
    ...Array.from(
      { length: Math.floor(spent(policy, calls) / BAR) },
      (_, i): Block => ({
        id: `time ${i}`,
        deck: 'time',
        col: i,
        label: '',
        tone: 'rose',
      }),
    ),
  ];
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      calls: calls.toLocaleString('en-US'),
      'next call takes': `${policy.cost[next]} ns`,
      'time so far': `${spent(policy, calls)} µs`,
    },
  };
}
const { cost, tier3At, tier4At } = EXAMPLE;

export const scene: Scene = {
  title: 'The more it runs, the faster it runs',
  note: 'The tested model with invented thresholds and costs, not HotSpot’s. Compiling takes no time here. The figure is the caller; the time bar has a cube for every full 50 µs.',
  chapters: ['Warming up', 'Code thrown away', 'Interpreter only'],
  frames: [
    frame(
      0,
      0,
      `The method starts as bytecode. The interpreter needs ${cost[0]} ns for each call.`,
    ),
    frame(
      0,
      tier3At,
      `After ${tier3At} calls it is hot, and tier 3 compiles it. This code is faster, and it also collects a profile.`,
    ),
    frame(
      0,
      1000,
      'Eight hundred calls later. The profile shows which paths are really taken.',
    ),
    frame(
      0,
      tier4At,
      'It is hot enough for tier 4, which uses the profile to optimize harder. The tier 3 code is retired.',
      {
        question: `The first ${tier3At} calls took ${spent(EXAMPLE, tier3At)} µs. How long will the last 500 take?`,
        options: ['12.5 µs', '70 µs', '175 µs'],
        answer: `${spent(EXAMPLE, CALLS) - spent(EXAMPLE, tier4At)} µs`,
        why: `${cost[4]} ns each, instead of ${cost[0]}.`,
      },
    ),
    frame(
      0,
      CALLS,
      'Five hundred calls, and the bar hardly moved. A benchmark that stops too early never sees this.',
    ),
    frame(
      1,
      DEOPT - CELL,
      'The same run, a little earlier. Tier 4 has bet that the profile stays true.',
      {
        question:
          'Then a call does something the profile never saw. Where does the next one run?',
        options: ['In tier 3', 'In the interpreter'],
        answer: 'In the interpreter',
        why: 'In this model the count starts again from nothing.',
      },
    ),
    frame(
      1,
      DEOPT,
      'A call does something the profile never saw. The optimized code cannot handle it and is thrown away.',
    ),
    frame(
      1,
      CALLS,
      `These 200 calls cost as much as the first 200. The method must warm up again: ${spent(POLICIES[1]!, CALLS)} µs in all.`,
    ),
    frame(
      2,
      CALLS,
      `With -Xint nothing is ever compiled: ${spent(POLICIES[2]!, CALLS)} µs for the same calls. Every one is as slow as the first.`,
    ),
  ],
};

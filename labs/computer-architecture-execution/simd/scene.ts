// The lesson's animated scene: out[i] = a[i] + b[i], one element at a time and
// then four lanes at once. Groups and sums come from the tested plan.
import {
  fill,
  type Block,
  type Deck,
  type Frame,
  type Scene,
} from '../../../src/lib/scene';
import { addByGroups, vectorPlan } from './lanes';

const LANES = 4;
const A = [1, 2, 3, 4, 5, 6];
const B = [10, 20, 30, 40, 50, 60];
const N = A.length;
export const OUT = addByGroups(A, B, LANES);
const decks: Deck[] = [
  { id: 'a', x: 0, y: 0, cols: N, label: 'a', tone: 'blue' },
  { id: 'b', x: 0, y: 2.7, cols: N, label: 'b', tone: 'violet' },
  {
    id: 'register',
    x: 0,
    y: 5.4,
    cols: LANES,
    label: 'Vector register',
    tone: 'amber',
  },
  { id: 'out', x: 0, y: 7.9, cols: N, label: 'out', tone: 'teal' },
];
const plan = vectorPlan(N, LANES);

function frame(
  chapter: number,
  text: string,
  options: {
    iterations: number;
    /** Elements already in out. */
    done: number;
    /** Elements being worked on, and whether they are added yet. */
    group?: { first: number; count: number; added: boolean };
    run: string;
    ask?: Frame['ask'];
  },
): Frame {
  const { iterations, done, group, run, ask } = options;
  const active = group
    ? Array.from({ length: group.count }, (_, i) => group.first + i)
    : [];
  const blocks: Block[] = [
    ...fill('a', A, { tone: 'blue', active }),
    ...fill('b', B, { tone: 'violet', active }),
    ...OUT.slice(0, done).map((sum, i) => ({
      id: `sum ${run} ${i}`,
      deck: 'out',
      col: i,
      label: String(sum),
      tone: 'teal' as const,
      state: active.includes(i) ? ('active' as const) : undefined,
    })),
  ];
  active.forEach((i, lane) => {
    if (i < done) return;
    if (group!.added)
      blocks.push({
        id: `sum ${run} ${i}`,
        deck: 'register',
        col: lane,
        label: String(OUT[i]),
        tone: 'teal',
        state: 'active',
      });
    else
      blocks.push(
        {
          id: `b copy ${run} ${i}`,
          deck: 'register',
          col: lane,
          label: String(B[i]),
          tone: 'violet',
        },
        {
          id: `a copy ${run} ${i}`,
          deck: 'register',
          col: lane,
          z: 1,
          label: String(A[i]),
          tone: 'blue',
        },
      );
  });
  return {
    chapter,
    text,
    decks,
    blocks,
    stats: { 'loop iterations': iterations, 'elements done': done },
    ask,
  };
}

const wide = plan.groups[0]!;
const rest = plan.groups.slice(1);
const total = plan.loopIterations;
const S = 'scalar';
const V = 'vector';
export const scene: Scene = {
  title: 'Four additions in one instruction',
  note: `out[i] = a[i] + b[i] for ${N} ints, with a register that holds ${LANES} of them. The values are examples.`,
  chapters: ['One at a time', 'Four lanes', 'Remainder'],
  frames: [
    frame(0, 'Two arrays to add, element by element.', {
      iterations: 0,
      done: 0,
      run: S,
    }),
    frame(
      0,
      'A scalar loop loads one pair. Three quarters of the register is unused.',
      {
        iterations: 1,
        done: 0,
        group: { first: 0, count: 1, added: false },
        run: S,
      },
    ),
    frame(0, 'It adds the pair and stores one result. That is one iteration.', {
      iterations: 1,
      done: 1,
      group: { first: 0, count: 1, added: true },
      run: S,
    }),
    frame(0, `Skip ahead: ${N} elements took ${N} iterations.`, {
      iterations: N,
      done: N,
      run: S,
    }),
    frame(
      1,
      `The vector loop loads ${wide.count} pairs at once, side by side in lanes.`,
      {
        iterations: 1,
        done: 0,
        group: { ...wide, added: false },
        run: V,
      },
    ),
    frame(
      1,
      'One instruction, paddd, adds all four lanes. No lane needs another’s result.',
      {
        iterations: 1,
        done: 0,
        group: { ...wide, added: true },
        run: V,
      },
    ),
    frame(1, 'One store writes all four results.', {
      iterations: 1,
      done: wide.count,
      group: { ...wide, added: true },
      run: V,
      ask: {
        question: `${plan.remainder} elements are left. Can the vector loop take them?`,
        options: ['Yes', 'No'],
        answer: plan.remainder < LANES ? 'No' : 'Yes',
        why: `It always reads ${LANES}, which would run past the end of the arrays.`,
      },
    }),
    ...rest.map((g, i) =>
      frame(
        2,
        i === 0
          ? 'So a scalar remainder loop takes the leftovers, one at a time.'
          : `Done in ${total} iterations instead of ${N}: ${N} ÷ ${LANES} is ${plan.vectorIterations} vector iteration, remainder ${plan.remainder}.`,
        {
          iterations: plan.vectorIterations + i + 1,
          done: g.first + g.count,
          group: { ...g, added: true },
          run: V,
        },
      ),
    ),
  ],
};

// The lesson's animated scene: virtual runtime as a race in which the task
// furthest behind runs next. Every position is a decision of the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, simulate, type Decision, type Task } from './fair';

const MS = 1_000_000;
const UNIT = 3;
const CELLS = 8;
export const PAIR: Task[] = EXAMPLE.tasks.slice(0, 2);
export const PAIR_MS = 24;
export const pair = simulate(PAIR, EXAMPLE.quantum, PAIR_MS);
export const trio = simulate(EXAMPLE.tasks, EXAMPLE.quantum, EXAMPLE.duration);

const LOOK = {
  A: { tone: 'blue', label: 'A, busy, nice 0' },
  B: { tone: 'amber', label: 'B, busy, nice 5' },
  C: { tone: 'teal', label: 'C, sleeps often, nice 0' },
} as const;
type Name = keyof typeof LOOK;

function track(name: Name, row: number): Deck {
  return {
    id: `track ${name}`,
    x: 0,
    y: row * 2.7,
    cols: CELLS,
    label: LOOK[name].label,
    tone: LOOK[name].tone,
    names: Array.from({ length: CELLS }, (_, i) => String(i * UNIT)),
  };
}

/** Virtual runtime of a sleeping task: where its last run ended. */
function asleepAt(decisions: readonly Decision[], name: string, time: number) {
  const last = decisions
    .filter((d) => d.picked === name && d.time < time)
    .at(-1)!;
  return last.candidates.find((c) => c.name === name)!.vruntime + MS;
}

function at(
  chapter: number,
  time: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const names: Name[] = chapter === 2 ? ['A', 'B', 'C'] : ['A', 'B'];
  const { decisions, timeline } = chapter === 2 ? trio : pair;
  const now = decisions.find((d) => d.time === time);
  if (!now) throw new RangeError(`no decision at ${time} ms`);
  const blocks = names.map((name): Block => {
    const runnable = now.candidates.find((c) => c.name === name);
    const vruntime = runnable?.vruntime ?? asleepAt(decisions, name, time);
    return {
      id: `task ${name}`,
      deck: `track ${name}`,
      col: vruntime / MS / UNIT,
      label: name,
      tone: LOOK[name].tone,
      state: !runnable ? 'muted' : now.picked === name ? 'active' : undefined,
    };
  });
  const spent = (name: Name) =>
    timeline.slice(0, time).filter((t) => t === name).length;
  return {
    chapter,
    text,
    decks: names.map(track),
    blocks,
    stats: {
      time: `${time} ms`,
      'runs next': now.picked!,
      ...Object.fromEntries(names.map((n) => [`${n} has run`, spent(n)])),
    },
    ask,
  };
}
const share = (name: string) => pair.timeline.filter((t) => t === name).length;

export const scene: Scene = {
  title: 'Whoever is furthest behind runs next',
  note: `The tested model on one CPU with ${EXAMPLE.quantum} ms slices. A cube’s position is its task’s virtual runtime; the outlined task runs next.`,
  chapters: ['Equal start', 'Unequal weights', 'A task that sleeps'],
  frames: [
    at(
      0,
      0,
      'Two busy tasks, both at virtual runtime 0. On a tie the first one listed runs: A.',
    ),
    at(
      0,
      3,
      'A ran for 3 ms and moved 3 to the right. Now B is behind, so B runs.',
      {
        question: 'B also runs for 3 ms, but at nice 5. How far does it move?',
        options: ['Less than 3', '3', 'About 9'],
        answer: 'About 9',
        why: 'Its weight is about a third of A’s, so its virtual runtime grows about three times as fast.',
      },
    ),
    at(1, 6, 'The same 3 ms moved B three times as far. A is behind again.'),
    at(1, 9, 'A runs, and is still behind.'),
    at(1, 12, 'And once more. A gets slice after slice until it catches up.'),
    at(1, 15, 'A has overtaken B, so B gets its next turn.'),
    at(
      1,
      21,
      `B is far ahead again, and A runs to the end. In ${PAIR_MS} ms, A gets ${share('A')} and B gets ${share('B')}.`,
    ),
    at(
      2,
      6,
      'A third task, C, needs only short runs. It is furthest behind here, so it runs, for 1 ms.',
    ),
    at(
      2,
      7,
      'C goes to sleep. While it sleeps its virtual runtime stands still, and A runs.',
    ),
    at(
      2,
      18,
      'C has just woken, but B is even further behind. C must wait for B’s whole slice.',
    ),
    at(2, 22, 'C has had its turn and sleeps again, while A moves on.', {
      question:
        'When C wakes, A will be ahead. Does C keep its old place and run until it catches up?',
      options: ['Yes', 'No'],
      answer: 'No',
      why: 'It could then hold the CPU for all the time it slept.',
    }),
    at(
      2,
      25,
      'C is moved up to the lowest runnable task. It runs soon, but cannot bank the time it slept.',
    ),
  ],
};

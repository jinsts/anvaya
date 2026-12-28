// The lesson's animated scene: one program position, three ways into the
// kernel. Handler, saved index and resume index come from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  enterKernel,
  returnToUser,
  type CpuState,
  type Entry,
} from './example';

const FIRST = 11;
const PC = 12;
const HANDLERS = [100, 200, 300];
const user: CpuState = { mode: 'user', pc: PC, resumePc: null };
const CASES: {
  event: Entry;
  handler: number;
  name: string;
  program: string[];
  before: string;
  enter: (saved: number) => string;
  back: (pc: number) => string;
  why: string;
}[] = [
  {
    event: 'syscall',
    handler: 100,
    name: 'System call',
    program: ['add', 'sys', 'mul'],
    before:
      'The program reaches index 12, a system call (sys): it asks the kernel to do something for it.',
    enter: (saved) =>
      `The CPU switches to kernel mode and jumps to the handler. It saves ${saved}: the syscall instruction has done its job.`,
    back: (pc) =>
      `The kernel returns to ${pc}, in user mode again. The program continues after its request.`,
    why: 'The request was all that instruction had to do, so it is complete.',
  },
  {
    event: 'fault',
    handler: 200,
    name: 'Page fault',
    program: ['add', 'ld', 'mul'],
    before:
      'This time index 12 is a load (ld), and the page it needs is not mapped. The load cannot finish.',
    enter: (saved) =>
      `The fault enters the kernel, which maps the page. The saved index is ${saved}, the load itself.`,
    back: (pc) =>
      `Back at ${pc}, the load runs again, and now it succeeds. The program never notices.`,
    why: 'The load did not happen, so it has to be tried again.',
  },
  {
    event: 'interrupt',
    handler: 300,
    name: 'Interrupt',
    program: ['add', 'sub', 'mul'],
    before:
      'Now a timer fires just after index 11 finishes. It has nothing to do with this program; 12 has not started.',
    enter: (saved) =>
      `The CPU enters the timer’s handler and saves ${saved}, the instruction that would have run next.`,
    back: (pc) =>
      `The kernel returns to ${pc}, which now runs for the first time.`,
    why: 'Nothing at 12 has run yet, so that is where the program continues.',
  },
];

const decks: Deck[] = [
  {
    id: 'user',
    x: 0,
    y: 0,
    cols: 3,
    label: 'User mode: the program',
    names: [0, 1, 2].map((i) => String(FIRST + i)),
    tone: 'blue',
  },
  {
    id: 'kernel',
    x: 0,
    y: 3.2,
    cols: 3,
    label: 'Kernel mode: handlers',
    names: ['call', 'fault', 'timer'],
    tone: 'violet',
  },
  { id: 'saved', x: 4.2, y: 3.2, cols: 1, label: 'Saved', tone: 'amber' },
];

function draw(index: number, state: CpuState): Block[] {
  const { program } = CASES[index]!;
  return [
    ...program.map((text, i): Block => ({
      id: `instruction ${index} ${i}`,
      deck: 'user',
      col: i,
      label: text,
      tone: 'blue',
      state: i + FIRST < PC ? 'muted' : undefined,
    })),
    {
      id: 'cpu',
      deck: state.mode === 'user' ? 'user' : 'kernel',
      col:
        state.mode === 'user' ? state.pc - FIRST : HANDLERS.indexOf(state.pc),
      z: state.mode === 'user' ? 1 : 0,
      label: 'CPU',
      shape: 'pawn',
      tone: 'teal',
      state: 'active',
    },
    ...(state.resumePc === null
      ? []
      : [
          {
            id: `saved ${index}`,
            deck: 'saved',
            col: 0,
            label: String(state.resumePc),
            tone: 'amber' as const,
            state: 'active' as const,
          },
        ]),
  ];
}

export const scene: Scene = {
  title: 'Three ways into the kernel, and back',
  note: 'The lesson’s model counts instructions, not bytes, and is not a real processor.',
  chapters: CASES.map((c) => c.name),
  frames: CASES.flatMap((c, chapter): Frame[] => {
    const kernel = enterKernel(user, c.event, c.handler);
    const back = returnToUser(kernel);
    return [
      {
        chapter,
        text: c.before,
        decks,
        blocks: draw(chapter, user),
        ask: {
          question: 'Which index should be saved, to continue from later?',
          options: ['11', '12', '13'],
          answer: String(kernel.resumePc),
          why: c.why,
        },
      },
      {
        chapter,
        text: c.enter(kernel.resumePc!),
        decks,
        blocks: draw(chapter, kernel),
      },
      { chapter, text: c.back(back.pc), decks, blocks: draw(chapter, back) },
    ];
  }),
};

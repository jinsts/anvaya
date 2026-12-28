// The lesson's animated scene: getpid crosses into the kernel by number and
// clock_gettime does not. Steps and numbers come from the tested call path.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { callPath, parseNumbers } from './trace';

export function pathScene(numbersText: string): Scene {
  const numbers = parseNumbers(numbersText);
  const getpid = callPath('getpid', numbers);
  const clock = callPath('clock_gettime', numbers);
  const table = [numbers.read!, numbers.write!, getpid.number!];
  const decks: Deck[] = [
    {
      id: 'user',
      x: 0,
      y: 0,
      cols: 3,
      label: 'User mode: your process',
      names: ['code', 'libc', 'vDSO'],
      tone: 'blue',
    },
    {
      id: 'shared',
      x: 5.2,
      y: 0,
      cols: 1,
      label: 'Shared page',
      tone: 'teal',
    },
    {
      id: 'kernel',
      x: 0,
      y: 3.6,
      cols: 4,
      label: 'Kernel mode: call table',
      names: ['entry', ...table.map(String)],
      tone: 'violet',
    },
    { id: 'rax', x: 5.2, y: 3.6, cols: 1, label: 'rax', tone: 'amber' },
  ];
  const HANDLERS = ['rd', 'wr', 'pid'];
  const frame = (
    chapter: number,
    where: ['user' | 'kernel', number],
    text: string,
    options: { rax?: string; used?: string; ask?: Frame['ask'] } = {},
  ): Frame => {
    const blocks: Block[] = [
      ...HANDLERS.map((label, i): Block => ({
        id: `handler ${label}`,
        deck: 'kernel',
        col: i + 1,
        label,
        tone: 'violet',
        state: options.used === label ? 'active' : undefined,
      })),
      {
        id: 'time',
        deck: 'shared',
        col: 0,
        label: 'now',
        tone: 'teal',
        state: options.used === 'time' ? 'active' : undefined,
      },
      {
        id: 'cpu',
        deck: where[0],
        col: where[1],
        // On top of the handler it is running.
        z: options.used && where[0] === 'kernel' ? 1 : 0,
        label: 'CPU',
        shape: 'pawn',
        tone: 'green',
        state: 'active',
      },
    ];
    if (options.rax)
      blocks.push({
        id: `rax ${options.rax}`,
        deck: 'rax',
        col: 0,
        label: options.rax,
        tone: 'amber',
        state: 'active',
      });
    return {
      chapter,
      text,
      decks,
      blocks,
      links:
        options.used === 'time'
          ? [{ id: 'read', from: 'time', to: 'cpu' }]
          : [],
      stats: {
        call: chapter ? `${clock.name}()` : `${getpid.name}()`,
        mode: where[0],
      },
      ask: options.ask,
    };
  };
  return {
    title: 'Two calls that look alike',
    note: 'The order of steps on x86-64 Linux with glibc. The kernel’s real entry path does more, and its table has hundreds of entries.',
    chapters: ['getpid', 'clock_gettime'],
    frames: [
      frame(
        0,
        ['user', 0],
        'Your code calls getpid(). So far it is an ordinary function call.',
      ),
      frame(
        0,
        ['user', 1],
        `The C library puts a number, ${getpid.number}, in a register. It cannot name a kernel address, only a service.`,
        { rax: String(getpid.number) },
      ),
      frame(
        0,
        ['kernel', 0],
        'The syscall instruction switches to kernel mode, at an entry point the kernel chose. It saves your registers and checks the number.',
        { rax: String(getpid.number) },
      ),
      frame(
        0,
        ['kernel', table.indexOf(getpid.number!) + 1],
        `Entry ${getpid.number} of the table is the handler for getpid. It runs with the kernel’s privileges.`,
        { rax: String(getpid.number), used: 'pid' },
      ),
      frame(
        0,
        ['user', 1],
        'The answer goes back in the same register, and the CPU is in user mode again. A negative value would become −1 and errno.',
        { rax: 'PID' },
      ),
      frame(
        1,
        ['user', 0],
        'Now clock_gettime(). From C it looks just the same.',
        {
          ask: {
            question: 'Does this one enter the kernel too?',
            options: ['Yes', 'No'],
            answer: clock.entersKernel ? 'Yes' : 'No',
            why: 'The time is no secret, so the kernel can leave it where every process may read it.',
          },
        },
      ),
      frame(
        1,
        ['user', 2],
        'The C library calls the vDSO instead: code that the kernel mapped into your process.',
      ),
      frame(
        1,
        ['user', 2],
        'It reads the time from memory that the kernel keeps up to date.',
        { used: 'time' },
      ),
      frame(
        1,
        ['user', 0],
        'And returns like any function. No switch to kernel mode, so strace never sees it.',
      ),
    ],
  };
}

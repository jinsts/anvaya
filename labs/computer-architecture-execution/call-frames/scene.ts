// The lesson's animated scene: GCC's scale_sum and sum_to run in the assembly
// lesson's interpreter. Every stack word, rsp, rbp and line is its record.
import type {
  Block,
  Deck,
  Frame,
  Listing as Code,
  Scene,
} from '../../../src/lib/scene';
import {
  HARNESS_RETURN,
  STACK_TOP,
  codeAddress,
  int32Bytes,
  parseListing,
  run,
  type Listing,
  type Reg,
} from '../reading-assembly/x86';

const COLS = 6;
const ENTRY = STACK_TOP - 8n;
/** 8-byte words below the top: 0 holds scale_sum's own return address. */
const word = (address: bigint) => Number((ENTRY - address) / 8n);
const decks: Deck[] = [
  {
    id: 'stack',
    x: 0,
    y: 0,
    cols: COLS,
    label: 'Stack: addresses fall to the right',
    names: Array.from({ length: COLS }, (_, i) => (i ? `−${8 * i}` : '0')),
    tone: 'blue',
  },
];

function trace(listings: readonly Listing[]) {
  const values = 0x5000n;
  const { initial, steps } = run(listings, 'scale_sum', {
    args: [values, 4n, 2n],
    memory: [{ address: values, bytes: int32Bytes([3, 5, 7, 9]) }],
  });
  // What each word holds, by what wrote it.
  const labels = new Map<bigint, string>([[ENTRY, 'ret']]);
  return steps.map((step, i) => {
    for (const { address } of step.stored) {
      const slot = address - (address % 8n);
      labels.set(
        slot,
        step.text.startsWith('pushq %')
          ? step.text.slice('pushq %'.length)
          : step.text.startsWith('call')
            ? 'ret'
            : 'args',
      );
    }
    const before = steps[i - 1] ?? initial;
    return { ...step, before, labels: new Map(labels) };
  });
}
type Step = ReturnType<typeof trace>[number];

export function framesScene(texts: {
  scaleO0: string;
  scaleO2: string;
  sumO0: string;
  sumO2: string;
}): Scene {
  const parsed = {
    scaleO0: parseListing(texts.scaleO0),
    scaleO2: parseListing(texts.scaleO2),
    sumO0: parseListing(texts.sumO0),
    sumO2: parseListing(texts.sumO2),
  };
  const slow = trace([parsed.scaleO0, parsed.sumO0]);
  const fast = trace([parsed.scaleO2, parsed.sumO2]);

  const draw = (
    state: Pick<Step, 'registers' | 'stack'>,
    labels: Map<bigint, string>,
    listings: readonly Listing[],
    fresh: number | null,
    framePointer: boolean,
  ): Pick<Frame, 'decks' | 'blocks' | 'tags' | 'stats'> => {
    const { rsp, rbp } = state.registers as Record<Reg, bigint>;
    const blocks: Block[] = state.stack.map(({ address, value }) => {
      const col = word(address);
      const code = value === null ? null : codeAddress(listings, value);
      return {
        id: `word ${col}`,
        deck: 'stack',
        col,
        label: value === null ? '?' : labels.get(address)!,
        tone:
          value === HARNESS_RETURN || code
            ? 'rose'
            : labels.get(address) === 'args'
              ? 'teal'
              : 'violet',
        state: value === null ? 'muted' : col === fresh ? 'active' : undefined,
      };
    });
    return {
      decks,
      blocks,
      tags: [
        { id: 'rsp', deck: 'stack', col: word(rsp), label: 'rsp' },
        ...(framePointer && word(rbp) >= 0 && word(rbp) < COLS
          ? [{ id: 'rbp', deck: 'stack', col: word(rbp), label: 'rbp' }]
          : []),
      ],
      stats: { 'bytes pushed or reserved': Number(ENTRY - rsp) },
    };
  };
  const show = (
    steps: readonly Step[],
    listings: readonly Listing[],
    level: string,
    find: (step: Step) => boolean,
    chapter: number,
    text: (step: Step) => string,
    ask?: Frame['ask'],
  ): Frame => {
    const step = steps.find(find);
    if (!step) throw new Error('No such step in the trace');
    const pushed = step.stored.length ? word(step.registers.rsp) : null;
    return {
      chapter,
      text: text(step),
      at: [`${step.function} ${level} ${step.index}`],
      ask,
      ...draw(step, step.labels, listings, pushed, level === '-O0'),
    };
  };
  const o0 = [parsed.scaleO0, parsed.sumO0];
  const o2 = [parsed.scaleO2, parsed.sumO2];
  const at =
    (name: string, text: string) =>
    (step: Step): boolean =>
      step.function === name && step.text.startsWith(text);
  const used = (step: Step) => Number(ENTRY - step.registers.rsp);
  const aligned = (step: Step) => step.rspAtCall! % 16n === 0n;
  const slowCall = slow.find(at('scale_sum', 'call'))!;
  const before = Number(ENTRY - slowCall.rspAtCall!);

  const S = (
    chapter: number,
    find: (step: Step) => boolean,
    text: (step: Step) => string,
    ask?: Frame['ask'],
  ) => show(slow, o0, '-O0', find, chapter, text, ask);
  const F = (find: (step: Step) => boolean, text: (step: Step) => string) =>
    show(fast, o2, '-O2', find, 3, text);

  const only = (listing: Listing, level: string, keep: RegExp): Code => {
    const lines: (readonly [string, string])[] = [];
    for (const i of listing.instructions) {
      if (keep.test(i.text))
        lines.push([`${listing.name} ${level} ${i.index}`, i.text]);
      else if (lines.at(-1)?.[1] !== '…') lines.push(['', '…']);
    }
    return { title: `${listing.name} at ${level}, stack instructions`, lines };
  };
  const stackCode =
    /^(endbr64|pushq|popq|call|leave|ret|movq %rsp|subq|movl %edx, -16)/;

  return {
    title: 'What a call leaves on the stack',
    note: 'GCC’s real code, run by the assembly lesson’s interpreter. Each cell is 8 bytes; rsp marks the last one in use.',
    chapters: ['Build a frame', 'Call', 'Unwind', 'The same at -O2'],
    listings: [
      only(parsed.scaleO0, '-O0', stackCode),
      only(parsed.sumO0, '-O0', stackCode),
      only(parsed.scaleO2, '-O2', stackCode),
    ],
    frames: [
      S(
        0,
        at('scale_sum', 'endbr64'),
        () =>
          'scale_sum has just been called. Its caller’s call pushed one word: the address to return to.',
      ),
      S(
        0,
        at('scale_sum', 'pushq'),
        () => 'pushq saves the caller’s frame pointer. rsp moves down 8 bytes.',
      ),
      S(
        0,
        at('scale_sum', 'movq %rsp'),
        () =>
          'rbp now marks this frame. It stays put while rsp moves, so locals have fixed offsets from it.',
      ),
      S(
        0,
        at('scale_sum', 'subq'),
        () =>
          'subq reserves 16 bytes. The space is only claimed: nothing has been written there yet.',
      ),
      S(
        0,
        at('scale_sum', 'movl %edx, -16'),
        () => 'The three arguments are stored in the reserved space.',
        {
          question: `rsp is ${before} bytes below its entry value. Is it a multiple of 16, as a call needs?`,
          options: ['Yes, aligned', 'No, misaligned'],
          answer: aligned(slowCall) ? 'Yes, aligned' : 'No, misaligned',
          why: `At entry rsp was 8 past a multiple of 16, and ${before} − 8 = ${before - 8} is a multiple of 16.`,
        },
      ),
      S(
        1,
        at('scale_sum', 'call'),
        () =>
          'call pushes the address of the instruction after it, then jumps to sum_to.',
      ),
      S(
        1,
        at('sum_to', 'pushq'),
        () => 'sum_to starts its own frame the same way: save rbp first.',
      ),
      S(
        1,
        at('sum_to', 'movq %rsp'),
        () =>
          'Two frames are now live. sum_to calls nothing, so it keeps its locals below rsp, in the red zone, without a subq.',
      ),
      S(
        2,
        at('sum_to', 'popq'),
        () => 'The work is done. popq restores scale_sum’s frame pointer.',
      ),
      S(
        2,
        at('sum_to', 'ret'),
        () =>
          'ret pops the return address into the instruction pointer, and scale_sum resumes after its call.',
      ),
      S(
        2,
        at('scale_sum', 'leave'),
        (step) =>
          `leave drops the whole frame at once: rsp goes back to rbp, then the saved rbp is popped. ${used(step)} bytes remain.`,
      ),
      F(
        at('scale_sum', 'endbr64'),
        () => 'Optimized, the same function starts from the same place.',
      ),
      F(
        at('scale_sum', 'pushq'),
        () =>
          'It saves only rbx, which it needs to keep factor across the call. No frame pointer, no reserved space.',
      ),
      F(at('scale_sum', 'call'), () => {
        const step = fast.find(at('scale_sum', 'call'))!;
        const depth = Number(ENTRY - step.rspAtCall!);
        return `The call is ${aligned(step) ? 'aligned' : 'misaligned'} at depth ${depth}: that one push did the padding too.`;
      }),
      F(
        at('scale_sum', 'popq'),
        () =>
          'After sum_to returns, popq restores rbx and only the return address is left.',
      ),
    ],
  };
}

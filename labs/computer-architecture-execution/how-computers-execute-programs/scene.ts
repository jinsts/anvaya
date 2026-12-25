// The lesson's animated scene: the tested datapath model's three steps, each
// drawn as fetch, execute and write. Every value shown comes from the run.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  BUMP,
  BUMP_START,
  assembly,
  runDatapath,
  type DatapathStep,
  type MachineState,
} from './datapath';

const ADDRESS = 1000;
const decks: Deck[] = [
  {
    id: 'imem',
    x: 0,
    y: 0,
    cols: 3,
    label: 'Instruction memory',
    names: ['0', '1', '2'],
    tone: 'violet',
  },
  { id: 'decoder', x: 4.6, y: 0, cols: 1, label: 'Decoder', tone: 'amber' },
  {
    id: 'registers',
    x: 0,
    y: 2.6,
    cols: 3,
    label: 'Registers',
    names: ['R0', 'R1', 'R2'],
    tone: 'blue',
  },
  { id: 'alu', x: 4.6, y: 2.6, cols: 1, label: 'ALU', tone: 'amber' },
  {
    id: 'dmem',
    x: 4.6,
    y: 5.2,
    cols: 1,
    label: 'Data memory',
    names: [String(ADDRESS)],
    tone: 'teal',
  },
];

const CHANGED = { register: 'A register', memory: 'Data memory' } as const;
const WHY = {
  load: 'The loaded value lands in R0; memory keeps its copy.',
  addi: 'The sum goes back to R0; data memory is not used.',
  store: 'R0 is only read; its value is written to memory.',
};
const ask = (step: DatapathStep): Ask => ({
  question: 'Besides the PC, which state will this instruction change?',
  options: ['A register', 'Data memory', 'Only the PC'],
  answer: CHANGED[step.changed],
  why: WHY[step.instruction.op],
});

const program = (pc: number): Block[] =>
  BUMP.map((instruction, i) => ({
    id: `instruction ${i}`,
    deck: 'imem',
    col: i,
    label: instruction.op === 'addi' ? 'add' : instruction.op,
    tone: 'violet',
    state: i === pc ? 'active' : i < pc ? 'muted' : undefined,
  }));
const registers = (state: MachineState, active = false): Block[] =>
  state.registers.slice(0, 3).map((value, i) => ({
    id: `R${i}`,
    deck: 'registers',
    col: i,
    label: String(value),
    tone: 'blue',
    state: active && i === 0 ? 'active' : i === 0 ? undefined : 'muted',
  }));
const memory = (state: MachineState, active = false): Block => ({
  id: 'memory',
  deck: 'dmem',
  col: 0,
  label: String(state.memory[ADDRESS]),
  tone: 'teal',
  state: active ? 'active' : undefined,
});

function frames(step: DatapathStep, chapter: number): Frame[] {
  const { before, after, instruction } = step;
  const { pc } = before;
  const text = assembly(instruction);
  const at = [String(pc)];
  const base = (state: MachineState) => ({
    chapter,
    at,
    decks,
    tags: [{ id: 'pc', deck: 'imem', col: Math.min(state.pc, 2), label: 'PC' }],
    stats: {
      PC: state.pc,
      R0: state.registers[0]!,
      [`memory[${ADDRESS}]`]: state.memory[ADDRESS]!,
    },
  });
  const fetched: Block = {
    id: `fetched ${pc}`,
    deck: 'decoder',
    col: 0,
    label: instruction.op === 'addi' ? 'add' : instruction.op,
    tone: 'violet',
    state: 'active',
  };
  const operand =
    instruction.op === 'addi' ? instruction.value : instruction.address;
  const inAlu: Block[] = [
    {
      id: `operand ${pc}`,
      deck: 'alu',
      col: 0,
      label: String(operand),
      tone: 'amber',
      state: 'active',
    },
  ];
  if (instruction.op === 'addi')
    inAlu.push({
      id: `read ${pc}`,
      deck: 'alu',
      col: 0,
      z: 1,
      label: String(before.registers[0]),
      tone: 'blue',
      state: 'active',
    });
  const execute =
    instruction.op === 'addi'
      ? `Execute: the ALU takes R0’s ${before.registers[0]} and the constant ${operand}.`
      : `Execute: the ALU passes address ${operand} on to data memory.`;
  const write =
    instruction.op === 'load'
      ? `Write: memory returns ${after.registers[0]}, and R0 keeps it. Memory still holds ${after.memory[ADDRESS]}.`
      : instruction.op === 'addi'
        ? `Write: the sum ${after.registers[0]} replaces R0. Memory still holds ${after.memory[ADDRESS]}: the new value exists only in the register.`
        : `Write: R0’s ${after.registers[0]} goes to address ${ADDRESS}. Only now does memory change, from ${before.memory[ADDRESS]} to ${after.memory[ADDRESS]}.`;
  return [
    {
      ...base(before),
      text: `Fetch: the PC holds ${pc}, so instruction ${pc}, ${text}, goes to the decoder.`,
      blocks: [...program(pc), fetched, ...registers(before), memory(before)],
      links: [
        {
          id: 'fetch',
          from: `instruction ${pc}`,
          to: 'decoder',
          label: 'fetch',
        },
      ],
    },
    {
      ...base(before),
      text: execute,
      ask: ask(step),
      blocks: [
        ...program(pc),
        fetched,
        ...registers(before),
        ...inAlu,
        memory(before),
      ],
      links:
        instruction.op === 'addi'
          ? [{ id: 'operand', from: 'R0', to: `read ${pc}`, label: 'read' }]
          : [{ id: 'operand', from: 'alu', to: 'memory', label: 'address' }],
    },
    {
      ...base(after),
      text: `${write} The PC moves to ${after.pc}.`,
      blocks: [
        ...program(pc),
        ...registers(after, step.changed === 'register'),
        memory(after, step.changed === 'memory'),
      ],
      links: [
        {
          id: 'result',
          from:
            instruction.op === 'load'
              ? 'memory'
              : instruction.op === 'addi'
                ? 'alu'
                : 'R0',
          to: step.changed === 'memory' ? 'memory' : 'R0',
          label: String(
            step.changed === 'memory'
              ? after.memory[ADDRESS]
              : after.registers[0],
          ),
        },
      ],
    },
  ];
}

const steps = runDatapath(BUMP, BUMP_START);
export const scene: Scene = {
  title: 'Three instructions through the datapath',
  note: 'A teaching datapath that finishes one instruction at a time. A real ISA with 4-byte instructions adds 4 to the PC, not 1.',
  chapters: ['Load', 'Add', 'Store'],
  listings: [
    {
      title: 'Program: add one to a value in memory',
      lines: BUMP.map((instruction, i) => [
        String(i),
        `${i}: ${assembly(instruction)}`,
      ]),
    },
  ],
  frames: steps.flatMap(frames),
};

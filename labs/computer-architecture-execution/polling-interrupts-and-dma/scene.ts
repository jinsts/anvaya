// The lesson's animated scene: the same four words sent to a device by the CPU
// and then by a DMA engine. Who works in each unit is the tested timeline's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { transferTimeline } from './notification';

export const WORDS = 4;
const decks: Deck[] = [
  { id: 'memory', x: 0, y: 0, cols: WORDS, label: 'Memory', tone: 'blue' },
  { id: 'cpu', x: -0.6, y: 2.8, cols: 2, label: 'CPU', tone: 'violet' },
  { id: 'engine', x: 2.6, y: 2.8, cols: 1, label: 'DMA engine', tone: 'amber' },
  { id: 'device', x: 0, y: 5.6, cols: WORDS, label: 'Device', tone: 'teal' },
];

function timeline(mechanism: 'pio' | 'dma', chapter: number) {
  const { cpu, engine } = transferTimeline(WORDS, mechanism);
  const carrier = mechanism === 'pio' ? 'cpu' : 'engine';
  // The state during unit `time` (1-based); 0 is before the transfer starts.
  return (time: number, text: string, ask?: Frame['ask']): Frame => {
    const slot = time ? cpu[time - 1]! : 'free';
    const lane = mechanism === 'pio' ? cpu : engine;
    const moving = time > 0 && lane[time - 1] === 'copy';
    const started = lane.slice(0, time).filter((s) => s === 'copy').length;
    const blocks: Block[] = Array.from({ length: WORDS }, (_, i) => {
      const inHand = moving && i === started - 1;
      return {
        id: `word ${chapter} ${i}`,
        deck: inHand ? carrier : i < started ? 'device' : 'memory',
        col: inHand ? (mechanism === 'pio' ? 1 : 0) : i,
        label: `w${i}`,
        tone: 'teal',
        state: inHand ? ('active' as const) : undefined,
      };
    });
    blocks.push({
      id: 'cpu worker',
      deck: 'cpu',
      col: 0,
      label:
        slot === 'free'
          ? 'other work'
          : slot === 'copy'
            ? 'copying'
            : slot === 'setup'
              ? 'setup'
              : 'handler',
      shape: 'pawn',
      tone: slot === 'free' ? 'green' : 'violet',
    });
    return {
      chapter,
      text,
      decks,
      blocks,
      stats: {
        time,
        'CPU units spent': cpu.slice(0, time).filter((s) => s !== 'free')
          .length,
      },
      ask,
      // The device tells the CPU that it is done.
      links:
        slot === 'interrupt' ? [{ id: 'irq', from: 'engine', to: 'cpu' }] : [],
    };
  };
}
const pio = timeline('pio', 0);
const dma = timeline('dma', 1);
const cost = (m: 'pio' | 'dma') => transferTimeline(WORDS, m);

export const scene: Scene = {
  title: 'Who carries the bytes?',
  note: 'The tested timeline in illustrative units: one word takes one unit, whoever moves it.',
  chapters: ['Programmed I/O', 'DMA'],
  frames: [
    pio(
      0,
      'Four words must go from memory to a device. The CPU is busy with another program.',
    ),
    pio(
      1,
      'With programmed I/O, the CPU stops that work and sets up the transfer.',
    ),
    pio(2, 'Then it copies the first word itself.'),
    pio(3, 'And the second. Each word passes through the CPU.'),
    pio(4, 'And the third.'),
    pio(
      cost('pio').cpu.length,
      `The last word is on its way. The CPU has spent ${cost('pio').cpuBusy} units, one for setup and one for every word.`,
    ),
    dma(0, 'The same four words, now with a DMA engine beside the CPU.'),
    dma(
      1,
      'The CPU only tells the engine where the data is, how much to move and which device takes it.',
      {
        question: 'What can the CPU do while the words move?',
        options: ['Other work', 'Only wait'],
        answer: cost('dma').cpu[1] === 'free' ? 'Other work' : 'Only wait',
        why: 'The engine reads memory and writes to the device by itself.',
      },
    ),
    dma(
      2,
      'The engine carries the first word while the CPU runs the other program.',
    ),
    dma(3, 'The second word follows, at no cost to the CPU.'),
    dma(4, 'So does the third.'),
    dma(5, 'And the last one.'),
    dma(
      cost('dma').cpu.length,
      `The engine raises an interrupt to say it is done. The CPU spent ${cost('dma').cpuBusy} units, and would spend the same on a much longer transfer.`,
    ),
  ],
};

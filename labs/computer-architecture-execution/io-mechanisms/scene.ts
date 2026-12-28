// The lesson's animated scene: one receive buffer from submission to reuse.
// Every phase, owner and refusal comes from the tested ownership model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { advance, owner, type Event, type Request } from './example';

const CAPACITY = 8;
const RECEIVED = 4;
const decksFor = (request: Request): Deck[] => [
  {
    id: 'driver',
    x: 0,
    y: 0,
    cols: 2,
    label: 'Driver',
    tone: 'blue',
  },
  {
    id: 'device',
    x: 4.5,
    y: 0,
    cols: 2,
    label: 'Network device',
    tone: 'amber',
  },
  {
    id: 'buffer',
    x: -0.7,
    y: 3,
    cols: CAPACITY,
    label:
      owner(request) === 'host'
        ? 'Buffer: the driver may use it'
        : 'Buffer: reserved for the device',
    tone: owner(request) === 'host' ? 'blue' : 'amber',
  },
];

function frame(
  chapter: number,
  request: Request,
  text: string,
  options: {
    bytes?: number;
    /** Where the message between driver and device is, and what it says. */
    message?: { deck: 'driver' | 'device'; label: string };
    fresh?: number;
    ask?: Frame['ask'];
  } = {},
): Frame {
  const { bytes = 0, message, fresh = bytes, ask } = options;
  const blocks: Block[] = [
    {
      id: 'the driver',
      deck: 'driver',
      col: 0,
      label: 'CPU',
      shape: 'pawn',
      tone: 'blue',
    },
    {
      id: 'the device',
      deck: 'device',
      col: 1,
      label: 'NIC',
      shape: 'pawn',
      tone: 'amber',
    },
    ...Array.from({ length: bytes }, (_, i): Block => ({
      id: `byte ${i}`,
      deck: 'buffer',
      col: i,
      label: `b${i}`,
      tone: 'teal',
      state: i >= fresh ? 'active' : undefined,
    })),
  ];
  if (message)
    blocks.push({
      id: `message ${message.label}`,
      deck: message.deck,
      col: message.deck === 'driver' ? 1 : 0,
      label: message.label,
      tone: 'violet',
      state: 'active',
    });
  return {
    chapter,
    text,
    decks: decksFor(request),
    blocks,
    stats: { request: request.phase, owner: owner(request) },
    ask,
  };
}

const ready: Request = { phase: 'ready', capacity: CAPACITY, transferred: 0 };
const flying = advance(ready, { type: 'submit' });
const done = advance(flying, { type: 'complete', bytes: RECEIVED });
const back = advance(done, { type: 'reclaim' });
/** Whether the protocol refuses an event in this phase. */
export function refused(request: Request, event: Event): boolean {
  try {
    advance(request, event);
    return false;
  } catch {
    return true;
  }
}
const early = refused(flying, { type: 'reclaim' });

export const scene: Scene = {
  title: 'Who may touch the buffer?',
  note: 'The tested ownership model with an 8-byte buffer. The amounts and the moment of the timeout are examples; no device is accessed.',
  chapters: ['Submit', 'Transfer', 'Reclaim'],
  frames: [
    frame(
      0,
      ready,
      'A driver wants to receive data. It has an empty 8-byte buffer, which it owns.',
    ),
    frame(
      0,
      ready,
      'It writes a descriptor: where the buffer is, and how large. The device does not know about it yet.',
      { message: { deck: 'driver', label: 'descriptor' } },
    ),
    frame(
      0,
      flying,
      'Submit: the device gets the descriptor. From now on the buffer is reserved for the device.',
      { message: { deck: 'device', label: 'descriptor' } },
    ),
    frame(
      1,
      flying,
      'Data arrives, and the device writes it straight into the buffer by DMA. The CPU copies nothing.',
      { bytes: 2, fresh: 0, message: { deck: 'device', label: 'descriptor' } },
    ),
    frame(
      1,
      flying,
      'It is taking long, and the application’s wait times out. The buffer looks idle.',
      {
        bytes: 2,
        message: { deck: 'device', label: 'descriptor' },
        ask: {
          question: 'May the driver take the buffer back now?',
          options: ['Yes', 'No'],
          answer: early ? 'No' : 'Yes',
          why: 'A timeout ends the wait, not the transfer. The device still has permission to write.',
        },
      },
    ),
    frame(
      1,
      flying,
      'Indeed, more bytes arrive. In a reused buffer they would have overwritten someone else’s data.',
      {
        bytes: RECEIVED,
        fresh: 2,
        message: { deck: 'device', label: 'descriptor' },
      },
    ),
    frame(
      2,
      done,
      `The device reports completion: ${done.transferred} bytes. The buffer is still reserved until the driver has processed this.`,
      {
        bytes: done.transferred,
        message: { deck: 'driver', label: 'completion' },
      },
    ),
    frame(
      2,
      back,
      `Reclaim: the driver has handled the completion, and owns the buffer again. It reads ${back.transferred} bytes, not all ${back.capacity}.`,
      { bytes: back.transferred, fresh: 0 },
    ),
  ],
};

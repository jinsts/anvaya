import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { windowExample } from './example';
import {
  MAX_FIELD,
  MAX_SHIFT,
  ReceiveWindow,
  SLOW_READER,
  shiftFor,
  solve,
  stream,
  throughput,
  type Stream,
} from './model';
import { STEPS, acks, queues, section } from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('window.txt'), 'utf8');
const WRITTEN = 80_000;

describe('the recorded stall', () => {
  it('closes the window without ever taking back a promise', () => {
    const list = acks(recorded);
    const edges = list.map(({ ack, window }) => ack + window);
    expect(edges).toEqual([...edges].sort((a, b) => a - b));
    expect(list.at(-1)!.window).toBe(0);
    // Everything acknowledged is still in the server's kernel.
    const { receiver } = queues(recorded, STEPS[0]);
    expect(list.at(-1)!.ack - 1).toBe(receiver);
  });

  it('keeps every byte in one queue or the other', () => {
    let read = 0;
    for (const step of STEPS) {
      const now = queues(recorded, step);
      read += now.read;
      expect(now.sender + now.receiver + read, step).toBe(WRITTEN);
    }
    expect(read).toBe(WRITTEN);
  });

  it('stays closed after a small read, like the model', () => {
    expect(section(recorded, STEPS[1])).toContain('window 0');
    const { receiver, sender } = queues(recorded, STEPS[0]);
    expect(queues(recorded, STEPS[1]).sender).toBe(sender);
    const model = solve(receiver, 8000, [{ receive: receiver }, { read: 500 }]);
    expect(model.map((a) => a.window)).toEqual([0, 0]);
  });

  it('is reopened only by a probe when the update is lost', () => {
    const lost = queues(recorded, STEPS[2]);
    expect(lost).toMatchObject({ receiver: 0, waits: true });
    const probed = queues(recorded, STEPS[3]);
    expect(probed).toMatchObject({ sender: 0, receiver: lost.sender });
    const story: Stream = {
      segments: 6,
      size: 1000,
      buffer: 3000,
      rtt: 100,
      gap: 10,
      persist: 200,
      reads: [{ at: 300, bytes: 3000 }],
      loseUpdate: true,
    };
    const kinds = stream(story).wires.map((w) =>
      w.lost ? `${w.kind} lost` : w.kind,
    );
    const from = kinds.indexOf('update lost');
    expect(kinds.slice(from, from + 4)).toEqual([
      'update lost',
      'probe',
      'ack',
      'data',
    ]);
  });
});

describe('the receiver', () => {
  it('prints the lesson’s output', () => {
    expect(windowExample()).toBe(
      [
        'held 1000, window 3000',
        'held 2000, window 2000',
        'held 3000, window 1000',
        'held 4000, window 0',
        'held 3400, window 0',
        'held 2800, window 1200',
        'held 3800, window 200',
        'held 0, window 4000',
      ].join('\n'),
    );
  });

  it('never moves the right edge back or past the buffer', () => {
    // Every order of six steps, each of which receives or reads some bytes.
    const steps = [
      { receive: 400 },
      { receive: 1000 },
      { read: 300 },
      { read: 1000 },
    ];
    for (let n = 0; n < 4 ** 6; n++) {
      const receiver = new ReceiveWindow(2500, 1000);
      let [arrived, taken, edge] = [0, 0, 2500];
      for (let i = 0; i < 6; i++) {
        const step = steps[Math.floor(n / 4 ** i) % 4]!;
        const { held, window } = receiver.announced;
        if ('receive' in step && step.receive! <= window) {
          receiver.receive(step.receive!);
          arrived += step.receive!;
        } else if ('read' in step && step.read! <= held) {
          receiver.read(step.read!);
          taken += step.read!;
        }
        const now = arrived + receiver.announced.window;
        expect(now).toBeGreaterThanOrEqual(edge);
        expect(now).toBeLessThanOrEqual(taken + 2500);
        edge = now;
      }
    }
  });

  it('gives the answers of practice card 01', () => {
    const after = solve(10_000, 1460, [
      { receive: 10_000 },
      { read: 1000 },
      { read: 400 },
      { read: 100 },
    ]);
    expect(after.slice(1).map((a) => a.window)).toEqual([0, 0, 1500]);
  });

  it('shifts only as far as the buffer needs', () => {
    expect(
      [MAX_FIELD, MAX_FIELD + 1, 2 ** 20, 12_500_000].map(shiftFor),
    ).toEqual([0, 1, 5, 8]);
    expect(shiftFor(MAX_FIELD * 2 ** MAX_SHIFT)).toBe(MAX_SHIFT);
    // The latency lesson's example: 64 KiB over 100 ms is about 5 Mbps.
    expect((throughput(65_536, 100) * 8) / 1e6).toBeCloseTo(5.24, 2);
  });
});

describe('the slow reader', () => {
  const { wires, samples } = stream(SLOW_READER);

  it('is never overrun, and ends with everything read', () => {
    for (const { held, window } of samples)
      expect(held + window).toBeLessThanOrEqual(SLOW_READER.buffer);
    expect(samples.at(-1)).toMatchObject({ held: 0 });
    expect(wires.filter((w) => w.kind === 'data')).toHaveLength(24);
    expect(wires.some((w) => w.lost || w.kind === 'probe')).toBe(false);
  });

  it('slows the sender to the pace of the program', () => {
    const sent = wires.filter((w) => w.kind === 'data').map((w) => w.sentAt);
    const gaps = sent.slice(1).map((at, i) => at - sent[i]!);
    // The link's pace at first, and one segment for each read in the end.
    expect(gaps.slice(0, 5)).toEqual([10, 10, 10, 10, 10]);
    expect(new Set(gaps.slice(-10))).toEqual(new Set([40]));
    expect(samples.some((s) => s.window === 0)).toBe(true);
  });

  it('probes a window that stays closed, twice as slowly each time', () => {
    const { wires } = stream({
      ...SLOW_READER,
      reads: [{ at: 2000, bytes: 8000 }],
      segments: 9,
    });
    const probes = wires.filter((w) => w.kind === 'probe').map((w) => w.sentAt);
    const waits = probes.slice(1).map((at, i) => at - probes[i]!);
    expect(waits).toEqual([400, 800]);
    expect(wires.filter((w) => w.kind === 'data')).toHaveLength(9);
  });
});

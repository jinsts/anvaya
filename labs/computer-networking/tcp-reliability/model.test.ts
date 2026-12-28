import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { timerExample } from './example';
import {
  INITIAL_RTO,
  MIN_RTO,
  PATH,
  RetransmissionTimer,
  TRIPS,
  solve,
  transfer,
  type Path,
} from './model';
import {
  acknowledged,
  repeatedAfter,
  section,
  selective,
  sent,
  timeouts,
} from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('loss.txt'), 'utf8');
/** The recorded transfer: ten segments over a path of almost no length. */
const TEN: Path = { ...PATH, segments: 10, rtt: 2, spacing: 5, rto: 200 };
const dataOf = (path: Path) =>
  transfer(path)
    .filter((w) => w.kind === 'data')
    .map((w) => w.number);
const runsOf = (path: Path) => {
  const runs: { ack: number; times: number }[] = [];
  for (const { kind, number } of transfer(path)) {
    if (kind !== 'ack') continue;
    if (runs.at(-1)?.ack === number) runs.at(-1)!.times++;
    else runs.push({ ack: number, times: 1 });
  }
  return runs;
};
/** The recording ends with the ACK of the client's FIN, one number later. */
const withoutFin = (runs: { ack: number }[]) =>
  runs.filter((run) => run.ack <= 10_001);

describe('against the kernel', () => {
  it('sends and acknowledges like Linux when the last segment is lost', () => {
    const path = { ...TEN, lose: [10] };
    expect(dataOf(path)).toEqual(sent(recorded, 'last'));
    expect(runsOf(path)).toEqual(withoutFin(acknowledged(recorded, 'last')));
    expect(repeatedAfter(recorded, 'last')).toBe(0.2);
    expect(selective(recorded, 'last')).toBeNull();
  });

  it('acknowledges the same bytes again and again after a gap', () => {
    // A tiny round trip: Linux had sent everything before it repeated. In
    // the model the same happens if the round trip outlasts the burst.
    const path = { ...TEN, rtt: 100, rto: 300, spacing: 5, lose: [3] };
    expect(dataOf(path)).toEqual(sent(recorded, 'third'));
    expect(runsOf(path)).toEqual(withoutFin(acknowledged(recorded, 'third')));
    expect(repeatedAfter(recorded, 'third')).toBe(0);
    // Everything after the lost segment had arrived.
    expect(selective(recorded, 'third')).toEqual([3001, 10_001]);
  });

  it('starts at 200 ms and doubles, and waits a second for a SYN', () => {
    const seen = timeouts(recorded);
    expect(seen.map((t) => t.ranOut)).toEqual([0, 1, 2, 3]);
    const timer = new RetransmissionTimer(MIN_RTO.linux);
    timer.sample(0.05);
    for (const { rto } of seen) {
      expect(timer.estimate.rto).toBe(rto);
      timer.timeout();
    }
    expect(section(recorded, 'first SYN lost')[0]).toBe(
      'connected after 1.0 s',
    );
    expect(new RetransmissionTimer().estimate.rto).toBe(INITIAL_RTO);
  });
});

describe('the timer', () => {
  it('prints the lesson’s output', () => {
    expect(timerExample()).toBe(
      [
        'round trip 80 ms: average 80, variation 40, timeout 240',
        'round trip 80 ms: average 80, variation 30, timeout 200',
        'round trip 160 ms: average 90, variation 42.5, timeout 260',
        'timer runs out: average 90, variation 42.5, timeout 520',
        'ACK of a repeat: average 90, variation 42.5, timeout 520',
        'round trip 80 ms: average 88.75, variation 34.375, timeout 226.25',
      ].join('\n'),
    );
  });

  it('keeps the RFC’s order: the variation uses the old average', () => {
    // By hand: |100 - 180| = 80; 50 + (80 - 50) / 4 = 57.5; 100 + 80 / 8.
    expect(solve([100, 180], MIN_RTO.linux)[1]).toEqual({
      srtt: 110,
      rttvar: 57.5,
      rto: 340,
    });
  });

  it('stays above every round trip of the chart', () => {
    const after = solve(TRIPS, MIN_RTO.linux);
    TRIPS.slice(1).forEach((trip, i) =>
      expect(after[i]!.rto, `trip ${i + 2}`).toBeGreaterThan(trip),
    );
    // One slow trip raises the margin by far more than the average.
    const [before, slow] = [after[7]!, after[8]!];
    expect(4 * (slow.rttvar! - before.rttvar!)).toBeGreaterThan(50);
    expect(slow.srtt! - before.srtt!).toBeLessThan(15);
  });

  it('adds up to the times the lesson gives', () => {
    const waits = (samples: number[], times: number) => {
      const timer = new RetransmissionTimer(MIN_RTO.linux);
      samples.forEach((rtt) => timer.sample(rtt));
      let at = 0;
      return Array.from({ length: times }, () => {
        at += timer.estimate.rto;
        timer.timeout();
        return at;
      });
    };
    // Repeats after a short outage, and practice card 01.
    expect(waits([0.05], 5)).toEqual([200, 600, 1400, 3000, 6200]);
    expect(waits([120, 120], 3)).toEqual([300, 900, 2100]);
  });

  it('keeps no estimate without a sample', () => {
    expect(solve([{ repeated: 40 }])[0]).toEqual({
      srtt: null,
      rttvar: null,
      rto: INITIAL_RTO,
    });
  });
});

describe('the transfer', () => {
  const finish = (path: Path) => transfer(path).at(-1)!.arrivesAt;

  it('repeats on the third duplicate, long before the timer', () => {
    const wires = transfer({ ...PATH, lose: [3] });
    const again = wires.filter((w) => w.why === 'fast' || w.why === 'timer');
    expect(again).toEqual([
      expect.objectContaining({ number: 2001, sentAt: 200, why: 'fast' }),
    ]);
    expect(finish({ ...PATH, lose: [3] })).toBe(300);
  });

  it('has to wait for the timer at the end, and for a thin gap', () => {
    const last = transfer({ ...PATH, lose: [6] });
    expect(last.some((w) => w.why === 'duplicate')).toBe(false);
    expect(last.find((w) => w.why === 'timer')).toMatchObject({
      number: 5001,
      sentAt: 480,
    });
    expect(finish({ ...PATH, lose: [6] })).toBe(580);
    // Two segments after the gap give two duplicates: one too few.
    const fourth = transfer({ ...PATH, lose: [4] });
    expect(fourth.filter((w) => w.why === 'duplicate')).toHaveLength(2);
    expect(fourth.some((w) => w.why === 'timer')).toBe(true);
  });

  it('needs no repeat without a loss', () => {
    const wires = transfer(PATH);
    expect(wires).toHaveLength(12);
    expect(finish(PATH)).toBe(200);
  });

  it('delivers everything, whichever first copies are lost', () => {
    for (let mask = 0; mask < 64; mask++) {
      const lose = [1, 2, 3, 4, 5, 6].filter((n) => mask & (1 << (n - 1)));
      const wires = transfer({ ...PATH, lose });
      const arrived = new Set(
        wires.filter((w) => w.kind === 'data' && !w.lost).map((w) => w.number),
      );
      expect(arrived.size, `lost ${lose.join()}`).toBe(6);
      expect(wires.at(-1)).toMatchObject({ kind: 'ack', number: 6001 });
    }
  });

  it('refuses paths it cannot follow', () => {
    for (const bad of [
      { segments: 0 },
      { segments: 1.5 },
      { rto: 100 },
      { spacing: 0 },
      { lose: [7] },
      { lose: [0] },
    ])
      expect(() => transfer({ ...PATH, ...bad })).toThrow(RangeError);
  });
});

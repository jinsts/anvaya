import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renoExample } from './example';
import {
  CubicWindow,
  LONG_PATH,
  RECORDED,
  Reno,
  recovery,
  roundsFor,
  sawtooth,
  shares,
  solve,
} from './model';
import {
  fallTimes,
  median,
  parseBottleneck,
  rate,
  reductions,
  samplesOf,
  type Run,
} from './recording';

const here = (name: string) => new URL(name, import.meta.url);
const recorded = JSON.parse(readFileSync(here('bottleneck.json'), 'utf8')) as {
  runs: Run[];
};
const runs = (algorithm: string, queue = 60_000) => {
  const found = recorded.runs.filter(
    (run) => run.algorithm === algorithm && run.queue === queue,
  );
  expect(found).toHaveLength(2);
  return found;
};
const roundTrip = (run: Run) =>
  median(
    samplesOf(run)
      .filter((sample) => sample.at >= 1000)
      .map((sample) => sample.rtt),
  );
const meanGap = (times: number[]) =>
  (times.at(-1)! - times[0]!) / (times.length - 1);

describe('the recorded transfers', () => {
  it.each(['reno', 'cubic'] as const)('follow the model of %s', (name) => {
    const model = sawtooth(name, RECORDED);
    for (const run of runs(name)) {
      const falls = reductions(run);
      expect(falls.length).toBeGreaterThanOrEqual(3);
      for (const [top, bottom] of falls) {
        // A sample can miss the peak by up to 50 ms, or two segments.
        expect(top).toBeGreaterThanOrEqual(model.most - 4);
        expect(top).toBeLessThanOrEqual(model.most);
        expect(Math.abs(bottom - model.least)).toBeLessThanOrEqual(2);
      }
      const ratio = meanGap(fallTimes(run)) / model.ms;
      expect(ratio).toBeGreaterThan(0.85);
      expect(ratio).toBeLessThan(1.15);
    }
  });

  it('get the same throughput from the link', () => {
    const rates = recorded.runs.map(rate);
    expect(Math.min(...rates)).toBeGreaterThan(9.3e6);
    expect(Math.max(...rates) / Math.min(...rates)).toBeLessThan(1.02);
  });

  it('wait in the queue unless BBR sends', () => {
    for (const bbr of runs('bbr'))
      for (const reno of runs('reno'))
        expect(roundTrip(bbr)).toBeLessThan(roundTrip(reno) / 3);
  });

  it('wait longer in a longer queue, without a loss', () => {
    for (const run of runs('cubic', 600_000)) {
      expect(run.dropped).toBe(0);
      expect(samplesOf(run).at(-1)!.rtt).toBeGreaterThan(250);
      expect(samplesOf(run).at(-1)!.repeated).toBe(0);
    }
    for (const run of runs('cubic'))
      expect(Math.max(...samplesOf(run).map((s) => s.rtt))).toBeLessThan(60);
  });
  it('start differently: Reno overshoots, CUBIC slows down before a loss', () => {
    const early = (run: Run) => samplesOf(run).filter((s) => s.at < 1000);
    for (const run of runs('reno'))
      expect(Math.max(...early(run).map((s) => s.window))).toBeGreaterThan(75);
    for (const run of runs('cubic')) {
      const unharmed = early(run).filter((s) => s.repeated === 0);
      expect(unharmed[0]!.window).toBeLessThan(30);
      // From there the window grows by a few segments per sample.
      for (let i = 1; i < unharmed.length; i++)
        expect(unharmed[i]!.window - unharmed[i - 1]!.window).toBeLessThan(6);
    }
  });

  it('refuses output it does not know', () => {
    expect(() => parseBottleneck('# reno 60000\nhello')).toThrow('Unexpected');
    expect(() => parseBottleneck('# reno 60000\ndropped 1')).toThrow(
      'without samples',
    );
    expect(() =>
      parseBottleneck('# reno 60000\n50 10 1.0 0 9000\n100 10 1.0 0 8000'),
    ).toThrow('two connections');
  });
});

describe('Reno', () => {
  it('prints the lesson’s output', () => {
    expect(renoExample()).toBe(
      [
        'acked: window 20, threshold none',
        'acked: window 40, threshold none',
        'loss: window 20, threshold 20',
        'acked: window 21, threshold 20',
        'acked: window 22, threshold 20',
        'timeout: window 1, threshold 11',
        'acked: window 2, threshold 11',
        'acked: window 4, threshold 11',
        'acked: window 8, threshold 11',
        'acked: window 11, threshold 11',
      ].join('\n'),
    );
  });

  it('gives the round trips the lesson counts', () => {
    // 2 MB in segments of 1,000 bytes; the latency lesson's page of 36.
    expect(roundsFor(2000)).toBe(8);
    expect(roundsFor(2000, 2000)).toBe(1);
    expect(roundsFor(36)).toBe(3);
    // Practice card 01.
    const windows = solve(
      ['timeout', ...Array<'acked'>(6).fill('acked')],
      50,
    ).map((state) => state.cwnd);
    expect(windows).toEqual([1, 2, 4, 8, 16, 25, 26]);
  });

  it('averages what RFC 9438 derives for a loss rate', () => {
    // Practice card 02: every nth segment is lost, and nothing else.
    const average = (every: number) => {
      const sender = new Reno();
      let [sent, sum] = [0, 0];
      for (let round = 0; round < 10_000; round++) {
        const { cwnd } = sender.state;
        const before = Math.floor(sent / every);
        sent += cwnd;
        sum += cwnd;
        if (Math.floor(sent / every) > before) sender.loss();
        else sender.acked();
      }
      return sum / 10_000;
    };
    for (const every of [1000, 4000])
      expect(average(every) / Math.sqrt(1.5 * every)).toBeCloseTo(1, 1);
    expect(average(1000)).toBeCloseTo(38.1, 1);
    expect(average(4000)).toBeCloseTo(78.4, 1);
  });
});

describe('CUBIC', () => {
  it('follows the RFC’s curve', () => {
    // By hand: K is the cube root of 12,500 * 0.3 / 0.4, 21.09 seconds, and
    // after 5 seconds the window is 0.4 * (5 - 21.09)^3 + 12,500 = 10,835.
    const window = new CubicWindow(LONG_PATH.most);
    expect(window.cwnd).toBe(8750);
    for (let i = 0; i < 50; i++) window.acked(i * 0.1, 0.1);
    expect(window.cwnd).toBeCloseTo(10_835.1, 1);
  });

  it('recovers on a long path when Reno has hardly begun', () => {
    const { most, rtt } = LONG_PATH;
    expect(recovery('reno', most, rtt)).toEqual({ rounds: 6250, seconds: 625 });
    expect(recovery('cubic', most, rtt).seconds).toBeCloseTo(20.1, 1);
    const last = (name: 'reno' | 'cubic') =>
      shares(name, most, rtt, 30, 0.5).at(-1)!;
    expect(last('reno').share).toBeCloseTo(0.52, 2);
    expect(last('cubic').share).toBeGreaterThan(1);
  });

  it('is not slower than Reno’s estimate on a short path', () => {
    const cubic = recovery('cubic', 57, 0.04);
    // The curve alone would need K: 3.5 seconds.
    expect(cubic.seconds).toBeLessThan(1.5);
  });
});

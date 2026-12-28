import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AT_ONCE, DRAINED, TOO_EARLY, lost, stop } from './deploy';
import { CHECKS, SETTINGS, SHARES, healthExample } from './example';
import { solve } from './model';
import { section } from './recording';

const recorded = readFileSync(
  'labs/computer-networking/health-and-draining/deploy.txt',
  'utf8',
);
const without = section(recorded, 'without draining');
const drained = section(recorded, 'with draining');
const requests = (part: Map<string, string>) =>
  [...part].filter(([key]) => /^re(quest|port)/.test(key)).map(([, v]) => v);

describe('the recorded deploys', () => {
  it('loses requests without draining until two checks have failed', () => {
    expect(requests(without).filter((r) => r.endsWith('502'))).toHaveLength(3);
    expect(without.get('report from before')).toBe('no answer 502');
    expect(without.get('check 1')).toBe('no answer, 200 200');
    expect(without.get('check 2')).toBe('no answer (out), 200 200');
    for (const i of [5, 6, 7, 8])
      expect(without.get(`request ${i}`)).toBe('b 200');
    expect(without.has('a ended with status 143')).toBe(true);
  });

  it('loses nothing with draining', () => {
    expect(requests(drained).every((r) => r.endsWith(' 200'))).toBe(true);
    expect(requests(drained)).toHaveLength(9);
    // It still worked after it was told to stop, and said no to checks.
    expect(drained.get('request 2')).toBe('a 200');
    expect(drained.get('check 1')).toBe('503, 200 200');
    expect(drained.get('report from before')).toBe('a 200');
    expect(drained.has('a ended with status 0')).toBe(true);
  });
});

describe('the plans', () => {
  it('count what each way loses', () => {
    expect([AT_ONCE, TOO_EARLY, DRAINED].map((p) => lost(stop(p)))).toEqual([
      7, 5, 0,
    ]);
    // Draining too short is no better than closing early for the last ones.
    expect(lost(stop({ ...DRAINED, closes: 300 }))).toBe(2);
    // An end that comes too soon cuts off what is still running.
    expect(lost(stop({ ...DRAINED, exits: 600 }))).toBe(1);
  });
});

describe('the model', () => {
  it('prints the lesson’s example', () =>
    expect(healthExample()).toBe(
      '4 s: 100 %, 6 s: 100 %, 8 s: 100 %, 10 s: 0 %, 12 s: 0 %, 14 s: 0 %, 16 s: 0 %, 18 s: 0 %, 20 s: 25 %, 22 s: 50 %, 24 s: 75 %\nlost requests: 7, 5, 0',
    ));

  it('takes the backend out at the third failure and brings it back slowly', () => {
    expect(CHECKS[SHARES.indexOf(0)]!.at).toBe(10_000);
    expect(SHARES.at(-1)).toBe(100);
    expect(SETTINGS).toEqual({ fall: 3, rise: 2, slowStart: 8000 });
  });

  it('counts bad answers and failed checks separately', () => {
    const settings = { fall: 2, rise: 1, eject: { errors: 2, for: 10 } };
    expect(
      solve(settings, [
        { at: 0, check: false },
        { at: 1, answer: false },
        { at: 2, check: true },
        { at: 3, answer: false },
      ]),
    ).toEqual([100, 100, 100, 0]);
  });
});

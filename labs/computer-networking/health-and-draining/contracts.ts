import { expect, it } from 'vitest';
import type { Event, Settings } from './model';

export function contracts(
  solve: (settings: Settings, events: Event[]) => number[],
) {
  /** "0+ 5- 9y 12n 20?" are good and bad checks, good and bad answers, looks. */
  const events = (text: string) =>
    text.split(' ').map((part): Event => {
      const at = Number(part.slice(0, -1));
      const kind = part.at(-1);
      if (kind === '?') return { at, look: true };
      return kind === '+' || kind === '-'
        ? { at, check: kind === '+' }
        : { at, answer: kind === 'y' };
    });
  const run = (settings: Settings, text: string) =>
    solve(settings, events(text)).join(' ');

  it('unseen case 1', () =>
    // Out after two failures, back after three good checks.
    expect(run({ fall: 2, rise: 3 }, '0+ 10- 20- 30- 40+ 50+ 60+ 70+')).toBe(
      '100 100 0 0 0 0 100 100',
    ));
  it('unseen case 2', () =>
    // A backend that flaps never has enough results in a row.
    expect(
      run({ fall: 2, rise: 2 }, '0- 1+ 2- 3+ 4- 5- 6+ 7- 8+ 9- 10+ 11+'),
    ).toBe('100 100 100 100 100 0 0 0 0 0 0 100'));
  it('unseen case 3', () =>
    // The share grows after the return, also between the checks.
    expect(
      run(
        { fall: 1, rise: 1, slowStart: 300 },
        '0- 100+ 101? 200+ 250? 399? 400? 900?',
      ),
    ).toBe('0 0 0 33 50 99 100 100'));
  it('unseen case 4', () =>
    // Bad answers take it out, although every check is good.
    expect(
      run(
        { fall: 3, rise: 1, eject: { errors: 3, for: 1000 } },
        '0n 1n 2y 3n 4n 5+ 6n 500+ 1005? 1006? 1007n 1008n 1009n',
      ),
    ).toBe('100 100 100 100 100 100 0 0 0 100 100 100 0'));
  it('unseen case 5', () =>
    // Late answers of a backend that is out do not count.
    expect(
      run(
        { fall: 1, rise: 1, eject: { errors: 2, for: 100 } },
        '0n 1- 2n 3n 4+ 5n 6y 7n 8n 9n 50n 107? 108? 109n',
      ),
    ).toBe('100 0 0 0 100 100 100 100 0 0 0 0 100 100'));
  it('unseen case 6', () =>
    // Out for two reasons: it comes back when both have gone.
    expect(
      run(
        { fall: 2, rise: 2, eject: { errors: 1, for: 1000 }, slowStart: 200 },
        '0n 10- 20- 1000? 1500+ 1600+ 1650? 1800?',
      ),
    ).toBe('0 0 0 0 0 0 25 100'));
  it('unseen case 7', () =>
    // The checks are good again first, and the ejection ends later.
    expect(
      run(
        { fall: 1, rise: 1, eject: { errors: 1, for: 1000 }, slowStart: 400 },
        '0n 10- 20+ 500? 1000? 1100? 1200- 1300+ 1400?',
      ),
    ).toBe('0 0 0 0 0 25 0 0 25'));
  it('unseen case 8', () => {
    expect(() => run({ fall: 0, rise: 1 }, '0+')).toThrow(RangeError);
    expect(() => run({ fall: 1, rise: 0 }, '0+')).toThrow(RangeError);
    expect(() => run({ fall: 1, rise: 1 }, '5+ 4+')).toThrow(RangeError);
    // Without `eject`, answers change nothing.
    expect(run({ fall: 1, rise: 1 }, '0n 1n 2n 3n')).toBe('100 100 100 100');
    expect(solve({ fall: 1, rise: 1 }, [])).toEqual([]);
  });
}

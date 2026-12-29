import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { PAUSE } from './example';
import { room, solve } from './model';
import { at, scene } from './scene';

describe('the backlog scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('never holds more than the queue has room for', () => {
    for (let time = 0; time <= 2500; time += 50)
      expect(
        at(time).filter((c) => c.deck === 'queue').length,
      ).toBeLessThanOrEqual(room(PAUSE.backlog));
  });

  it('ends with every client accepted when the model says', () => {
    const outcomes = solve(PAUSE);
    outcomes.forEach(({ connected, accepted }, client) => {
      const deck = (time: number) =>
        at(time).find((c) => c.client === client)?.deck;
      expect(deck(accepted!)).toBe('program');
      expect(deck(accepted! - 1)).toBe(
        accepted! > connected! ? 'queue' : 'outside',
      );
    });
    const waits = outcomes.map((o, i) => o.connected! - PAUSE.arrivals[i]!);
    expect(waits).toEqual([0, 0, 0, 2000, 2000]);
    // The queue has been empty since client 3 was accepted.
    expect(outcomes[3]!.connected! - outcomes[2]!.accepted!).toBe(600);
  });

  it('counts the dropped SYNs', () =>
    expect(scene.frames.map((f) => f.stats!['SYNs dropped'])).toEqual([
      0, 0, 2, 4, 4, 4, 4, 4,
    ]));
});

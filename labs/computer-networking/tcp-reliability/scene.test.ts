import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { PATH, transfer } from './model';
import { moment, scene } from './scene';

const times = (chapters: number[]) =>
  scene.frames
    .filter((f) => chapters.includes(f.chapter))
    .map((f) => Number(String(f.stats!.time).split(' ')[0]));

describe('the loss scene', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('repeats and ends when the model does', () => {
    for (const [lose, chapters, why] of [
      [3, [0, 1], 'fast'],
      [6, [2], 'timer'],
    ] as const) {
      const wires = transfer({ ...PATH, lose: [lose] });
      const repeat = wires.find((w) => w.why === why)!;
      expect(times([...chapters])).toContain(repeat.sentAt);
      expect(times([...chapters]).at(-1)).toBe(wires.at(-1)!.arrivesAt);
    }
    // "300 ms of silence" and "almost twice as late".
    expect(480 - 180).toBe(PATH.rto);
    expect(580 / 300).toBeGreaterThan(1.9);
  });

  it('holds what the text says at each moment', () => {
    expect(moment(3, 40)).toMatchObject({ sent: [1, 2, 3], held: [] });
    expect(moment(3, 70)).toMatchObject({ held: [1, 2], wants: 2001 });
    expect(moment(3, 110)).toMatchObject({ held: [1, 2, 4], wants: 2001 });
    expect(moment(3, 150)).toMatchObject({
      held: [1, 2, 4, 5, 6],
      wants: 2001,
      duplicates: 0,
    });
    expect(moment(3, 180).duplicates).toBe(2);
    expect(moment(3, 200).duplicates).toBe(3);
    expect(moment(3, 250).wants).toBe(6001);
    expect(moment(3, 300).confirmed).toBe(6001);
    expect(moment(6, 130)).toMatchObject({ held: [1, 2, 3, 4, 5] });
    expect(moment(6, 180)).toMatchObject({ confirmed: 5001, duplicates: 0 });
    expect(moment(6, 580)).toMatchObject({ confirmed: 6001, duplicates: 0 });
  });
});

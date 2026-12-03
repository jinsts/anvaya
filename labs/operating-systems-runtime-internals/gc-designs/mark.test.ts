import { expect, it } from 'vitest';
import { EXAMPLE, mark, markExample } from './mark';
import recording from './gc.json';

it('prints the lesson’s expected output', () =>
  expect(markExample()).toBe(
    'without barrier: kept A B; lost C\nwith barrier: kept A B C; lost none',
  ));

it('the barrier step shades C grey right after the write into black A', () => {
  const steps = mark(EXAMPLE.heap, EXAMPLE.roots, EXAMPLE.writes, true).steps;
  const write = steps.find((s) => s.event.startsWith('program writes A[1]'))!;
  expect(write.event).toContain('barrier shades C grey');
  expect(write.colors).toMatchObject({ A: 'black', B: 'grey', C: 'grey' });
});

it('card 01: a new pointer from black R to white Q, with Q still reachable through grey P', () => {
  const heap = { R: ['P', null], P: ['Q'], Q: [] };
  const writes = [{ after: 1, object: 'R', slot: 1, value: 'Q' }];
  for (const barrier of [false, true])
    expect(mark(heap, ['R'], writes, barrier)).toMatchObject({
      survivors: ['P', 'Q', 'R'],
      lost: [],
    });
});

it('the recording: many short young-generation collections, one whole-heap collection marked partly in steps', () => {
  const scavenges = recording.collections.filter((c) => c.kind === 'Scavenge');
  const major = recording.collections.filter((c) => c.kind !== 'Scavenge');
  expect(scavenges.length).toBeGreaterThanOrEqual(10);
  expect(major.length).toBeGreaterThanOrEqual(1);
  expect(scavenges.length).toBeGreaterThan(10 * major.length);
  const pauses = scavenges.map((c) => c.pauseMs).sort((a, b) => a - b);
  const median = pauses[Math.floor(pauses.length / 2)]!;
  for (const m of major) {
    expect(median).toBeLessThan(m.pauseMs);
    expect(m.incrementalSteps ?? 0).toBeGreaterThan(1);
  }
  expect(recording.output).toContain('kept 100000 of 2000000');
  expect(recording.environment).toContain('not the owner');
});

import { readFileSync } from 'node:fs';
import { describe as group, expect, it } from 'vitest';
import {
  OLD,
  SAFE,
  UNSAFE,
  afterCrash,
  durabilityExample,
  everyCrash,
} from './durability';
import cost from './cost.json';

const trace = readFileSync(
  'labs/operating-systems-runtime-internals/fsync/save-trace.txt',
  'utf8',
);

it('prints the lesson example', () => {
  expect(durabilityExample()).toBe(
    'safe: 0 config.txt="port=80" | 1 config.txt="port=80" | 2 config.txt="port=80" | 3 config.txt="port=80" | 4 config.txt="port=80" | 5 config.txt="port=8080"\nno fsync before rename: 0 config.txt="port=80" | 1 config.txt="port=80" | 2 config.txt="port=80" | 3 config.txt="port=80" | 4 config.txt=""',
  );
});

group('the model', () => {
  it('never leaves the safe sequence with anything but old or new', () => {
    for (const c of everyCrash(OLD, SAFE))
      expect(['port=80', 'port=8080']).toContain(c.files['config.txt']);
  });
  it('can leave an empty file without fsync before rename', () => {
    expect(afterCrash(OLD, UNSAFE, UNSAFE.length)).toEqual({
      'config.txt': '',
    });
  });
  it('answers card 01’s prediction', () => {
    const ops = [
      { op: 'write' as const, name: 'log', data: 'a b c' },
      { op: 'fsync' as const, name: 'log' },
      { op: 'write' as const, name: 'log', data: 'a b c d' },
    ];
    expect(afterCrash({ log: 'a b' }, ops, 3)).toEqual({ log: 'a b c' });
  });
});

group('the recordings', () => {
  // save.c's trace makes the safe sequence's calls in the model's order:
  // write the temporary file, fsync it, rename, fsync the directory.
  it('traced the safe sequence in order', () => {
    const calls = [...trace.matchAll(/^P1 (\w+)\(/gm)].map((m) => m[1]);
    expect(calls).toEqual([
      'openat',
      'write',
      'fsync',
      'close',
      'rename',
      'openat',
      'fsync',
      'close',
      'write',
      'exit_group',
    ]);
  });
  // The lesson says: with fsync after every 4 KiB write, each write took
  // about a hundred times as long, and fsync was slower in every round.
  it('measured fsync far slower than a write to the page cache', () => {
    const by = (kind: string) =>
      cost.records.filter((r) => r.kind === kind).map((r) => r.nsPerWrite);
    const median = (xs: number[]) => {
      const s = [...xs].sort((a, b) => a - b);
      return s[(s.length - 1) >> 1]!;
    };
    const ratio = median(by('write+fsync')) / median(by('write'));
    expect(ratio).toBeGreaterThan(50);
    expect(ratio).toBeLessThan(200);
    const plain = cost.records.filter((r) => r.kind === 'write');
    const synced = cost.records.filter((r) => r.kind === 'write+fsync');
    plain.forEach((p, i) =>
      expect(synced[i]!.nsPerWrite).toBeGreaterThan(30 * p.nsPerWrite),
    );
    expect(cost.environment).toContain('not the owner');
  });
});

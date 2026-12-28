import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { end, scene } from './scene';
import { sharing } from './sharing';

const recorded = readFileSync(
  join(import.meta.dirname, 'share-output.txt'),
  'utf8',
);

it('ends where share.c’s recorded run ends', () => {
  expect(sceneProblems(scene)).toEqual([]);
  expect(recorded).toContain(`main reads counter ${end.counter.main}`);
  expect(recorded).toContain(`child set counter to ${end.counter.child}`);
  expect(recorded).toContain(`opened descriptor ${end.open.child[1]}`);
  expect(recorded).toContain('it still has descriptor 7: yes');
  expect(recorded).toContain('descriptor 8 in main: not open');
  expect(recorded).toMatch(
    new RegExp(`child:.*Threads ${end.threads.child.length}\\n`),
  );
});

it('agrees with the model on what is shared and what is copied', () => {
  for (const what of ['globals and heap', 'file descriptors']) {
    expect(sharing(what, 'thread')).toBe('shared');
    expect(sharing(what, 'fork')).toBe('copied');
  }
});

import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { falseSharing } from './models';
import { WRITES, sharingScene } from './sharingScene';

it('counts the ownership requests the MESI model counts', () => {
  expect(sceneProblems(sharingScene)).toEqual([]);
  const model = falseSharing(WRITES.length);
  const end = (chapter: number) =>
    sharingScene.frames.filter((f) => f.chapter === chapter).at(-1)!.stats![
      'ownership requests'
    ];
  expect(end(0)).toBe(model.sharedOwnershipRequests);
  expect(end(1)).toBe(model.paddedOwnershipRequests);
  // “However long the loop runs”: padding costs the same for more writes.
  expect(falseSharing(100).paddedOwnershipRequests).toBe(end(1));
});

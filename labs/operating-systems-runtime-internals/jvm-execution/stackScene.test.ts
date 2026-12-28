import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { firstTurn, parse, run, stackScene } from './stackScene';

const javap = readFileSync(join(import.meta.dirname, 'hot-javap.txt'), 'utf8');
const code = parse(javap);

/** Hot.score, written out from Hot.java. */
function score(x: bigint) {
  let h = x;
  for (let i = 0n; i < 20n; i++)
    h = BigInt.asIntN(64, h * 31n + (BigInt.asUintN(64, h) >> 7n) + i);
  return h;
}

it('runs the recorded bytecode as the Java source says', () => {
  expect(code).toHaveLength(22);
  for (const x of [0n, 4n, 100_000n, -7n, 9_007_199_254_740_993n])
    expect(run(code, x).result).toBe(score(x));
});

it('shows one turn of the loop', () => {
  const scene = stackScene(javap);
  const turn = firstTurn(code);
  expect(sceneProblems(scene)).toEqual([]);
  expect(turn[0]!.stack).toEqual([]);
  expect(turn.at(-1)!.ran).toBe(30);
  expect(turn.at(-1)!.locals).toMatchObject({ 2: 124n, 4: 1n });
  // Every instruction of the body is highlighted once, in order.
  expect(scene.frames.flatMap((f) => f.at)).toEqual(
    scene.listings![0]!.lines.map(([id]) => id),
  );
});

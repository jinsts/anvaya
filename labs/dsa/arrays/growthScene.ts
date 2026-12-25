// The lesson's second scene: the same eight appends into a buffer that doubles
// and one that grows by a cell. Copy counts are the tested `growthCopies`.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { growthCopies, type GrowthPolicy } from './operations';

export const APPENDS = 8;
const POLICIES: {
  id: GrowthPolicy;
  label: string;
  tone: Deck['tone'];
}[] = [
  { id: 'double', label: 'Doubles', tone: 'teal' },
  { id: 'plus-one', label: 'Grows by one', tone: 'rose' },
];
export const totals = {
  double: growthCopies(APPENDS, 1, 'double'),
  'plus-one': growthCopies(APPENDS, 1, 'plus-one'),
};

/** The buffer after `k` appends: a resize shows as a rise in the copies. */
export function bufferAfter(policy: GrowthPolicy, k: number) {
  let capacity = 1;
  let generation = 0;
  let copied = 0;
  for (let i = 1; i <= k; i++) {
    copied = totals[policy][i - 1]! - (totals[policy][i - 2] ?? 0);
    if (!copied) continue;
    generation++;
    capacity = policy === 'double' ? 2 * copied : copied + 1;
  }
  return { capacity, generation, copied };
}

function frame(
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const now = POLICIES.map((p) => ({ ...p, ...bufferAfter(p.id, k) }));
  return {
    chapter,
    text,
    ask,
    decks: now.map((p, i) => ({
      id: p.id,
      x: 0,
      y: i * 3,
      cols: p.capacity,
      label: p.label,
      tone: p.tone,
    })),
    blocks: now.flatMap((p) =>
      Array.from({ length: k }, (_, col): Block => ({
        // A new buffer gets new pieces, so a copied value lands again.
        id: `${p.id} buffer ${p.generation} cell ${col}`,
        deck: p.id,
        col,
        label: String(col + 1),
        tone: p.tone,
        state: p.copied || col === k - 1 ? 'active' : undefined,
      })),
    ),
    stats: {
      appends: k,
      'copies, doubling': totals.double[k - 1] ?? 0,
      'copies, by one': totals['plus-one'][k - 1] ?? 0,
    },
  };
}

export const scene: Scene = {
  title: 'Eight appends, two ways to grow',
  note: 'The tested model, from one empty cell. Only values copied by a resize are counted. Bright cubes were written in this step.',
  chapters: ['Both keep up', 'They part'],
  frames: [
    frame(0, 0, 'Two empty arrays, one cell each. Both get the same appends.'),
    frame(0, 1, 'The first value fits in both.'),
    frame(
      0,
      2,
      'The second does not. Each allocates two cells and copies one value.',
    ),
    frame(
      0,
      3,
      'Both are full again and copy two values. One now has four cells, the other three.',
    ),
    frame(0, 4, 'The first has a spare cell. The second copies all three.'),
    frame(
      0,
      5,
      'Now both were full, and both copied four values. One got eight cells, the other five.',
      {
        question: 'Three more appends. How many copies will each need?',
        options: ['None and 18', '3 and 3', '4 and 8'],
        answer: 'None and 18',
        why: 'Doubling left three free cells. Growing by one copies 5, then 6, then 7.',
      },
    ),
    frame(1, 6, 'One just writes. The other copies five values first.'),
    frame(1, 7, 'Then six.'),
    frame(
      1,
      8,
      `Then seven. After eight appends it is ${totals.double.at(-1)} copies against ${totals['plus-one'].at(-1)}, and the gap keeps widening.`,
    ),
  ],
};

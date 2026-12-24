// The lesson's animated scene: the safe save and the one without the first
// fsync. What a crash leaves comes from the tested durability model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { OLD, SAFE, UNSAFE, afterCrash, type Op } from './durability';

const NAME = 'config.txt';
const SEQUENCES = [SAFE, UNSAFE];
const word = (contents: string | undefined) =>
  contents === undefined
    ? 'missing'
    : contents === ''
      ? 'empty'
      : contents === OLD[NAME]
        ? 'old'
        : 'new';
/** What config.txt holds if the power fails after `k` steps. */
export const survives = (run: number, k: number) =>
  word(afterCrash(OLD, SEQUENCES[run]!, k)[NAME]);

const decks: Deck[] = [
  {
    id: 'memory',
    x: 0,
    y: 0,
    cols: 2,
    label: 'Page cache',
    names: ['conf', 'tmp'],
    tone: 'blue',
  },
  {
    id: 'disk',
    x: 0,
    y: 3,
    cols: 2,
    label: 'On disk',
    names: ['conf', 'data'],
    tone: 'green',
  },
  {
    id: 'crash',
    x: 3.8,
    y: 3,
    cols: 1,
    label: 'After a crash',
    names: ['conf'],
    tone: 'rose',
  },
];
const cube = (
  id: string,
  deck: string,
  col: number,
  label: string,
  state?: Block['state'],
): Block => ({
  id,
  deck,
  col,
  label: label === 'empty' ? '∅' : label,
  tone: label === 'old' ? 'amber' : label === 'empty' ? 'rose' : 'teal',
  state,
});
function frame(
  run: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const done = SEQUENCES[run]!.slice(0, k);
  const has = (op: Op['op']) => done.some((o) => o.op === op);
  const blocks: Block[] = [];
  const last = done.at(-1)?.op;
  // In memory: the old file until the rename, and the temporary one.
  if (!has('rename')) blocks.push(cube('old in memory', 'memory', 0, 'old'));
  if (has('create'))
    blocks.push(
      cube(
        'new in memory',
        'memory',
        has('rename') ? 0 : 1,
        has('write') ? 'new' : 'empty',
        last === 'create' || last === 'write' || last === 'rename'
          ? 'active'
          : undefined,
      ),
    );
  // On disk: the name leads to the old file until the directory is synced.
  if (!has('fsyncDir')) blocks.push(cube('old on disk', 'disk', 0, 'old'));
  if (has('fsync'))
    blocks.push(
      cube(
        'new on disk',
        'disk',
        has('fsyncDir') ? 0 : 1,
        'new',
        last === 'fsync' || last === 'fsyncDir' ? 'active' : undefined,
      ),
    );
  else if (has('fsyncDir'))
    blocks.push(cube('new on disk', 'disk', 0, 'empty', 'active'));
  const left = survives(run, k);
  blocks.push(cube('left', 'crash', 0, left));
  return {
    chapter: run,
    text,
    ask,
    decks,
    blocks,
    stats: { step: k, 'a crash now leaves': left },
  };
}

export const scene: Scene = {
  title: 'What the disk really knows',
  note: 'The tested model, which assumes the kernel writes nothing back on its own. conf is config.txt and tmp the new file; “data” on the disk is saved contents that no name leads to yet. ∅ is an empty file.',
  chapters: ['The safe save', 'One fsync left out'],
  frames: [
    frame(
      0,
      0,
      'The old config.txt is in memory and on disk. The rose platform shows what you would find after a power cut right now.',
    ),
    frame(
      0,
      2,
      'A new file, config.txt.tmp, is created and written. So far it exists only in memory.',
    ),
    frame(
      0,
      3,
      'fsync puts its contents on disk. No name on the disk leads there yet, so a crash still finds the old file.',
    ),
    frame(
      0,
      4,
      'rename makes the new file config.txt, in one step. But that, too, has happened only in memory.',
    ),
    frame(
      0,
      5,
      'fsync on the directory saves the name. At every step, a crash found the old file or the new one, whole.',
    ),
    frame(
      1,
      0,
      'The same again, but this time in a hurry: no fsync on the new file.',
    ),
    frame(1, 2, 'Create and write, as before.'),
    frame(
      1,
      3,
      'Straight to the rename. Every program that looks sees the new contents.',
      {
        question: 'Now the directory is synced. What does a crash leave?',
        options: ['The old file', 'The new file', 'An empty file'],
        answer: 'An empty file',
        why: 'The name was saved, the contents never were.',
      },
    ),
    frame(
      1,
      4,
      'The disk knows the new name, but no contents: config.txt is empty. The program saw no error at all.',
    ),
  ],
};

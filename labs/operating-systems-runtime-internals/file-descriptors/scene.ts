// The lesson's animated scene: the steps fds.c takes, from the tested model.
// An arrow runs from a descriptor to its open-file description.
import type { Block, Deck, Frame, Link, Scene } from '../../../src/lib/scene';
import { FIRST_FREE, RECORDED, run, type Result } from './fds';

const FDS = [3, 4, 5];
/** The model's tables after each step; index 0 is before the first. */
export const states: Result[] = Array.from(
  { length: RECORDED.length + 1 },
  (_, k) => run(RECORDED.slice(0, k)),
);
const DESCRIPTIONS = 3;
function frame(
  chapter: number,
  k: number,
  child: string | null,
  lit: { process: string; fd: number } | null,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { tables } = states[k]!;
  const processes = ['P1', ...(child ? [child] : [])];
  const decks: Deck[] = [
    ...processes.map((p, i): Deck => ({
      id: p,
      x: 0,
      y: i === 0 ? 0 : 5.8,
      cols: FDS.length,
      label: `${p === 'P1' ? 'P1' : 'The child'}’s descriptors`,
      names: FDS.map(String),
      tone: i === 0 ? 'blue' : 'violet',
    })),
    {
      id: 'files',
      x: 0.6,
      y: 2.9,
      cols: DESCRIPTIONS,
      label: 'Open-file descriptions',
      names: Array.from({ length: DESCRIPTIONS }, (_, i) => `#${i + 1}`),
      tone: 'amber',
    },
  ];
  const offsets = new Map<number, number>();
  const blocks: Block[] = [];
  const links: Link[] = [];
  for (const p of processes)
    for (const s of tables[p] ?? []) {
      offsets.set(s.description, s.offset);
      const id = `${p} ${s.fd}`;
      blocks.push({
        id,
        deck: p,
        col: s.fd - FIRST_FREE,
        label: s.cloexec ? 'cx' : String(s.fd),
        tone: p === 'P1' ? 'blue' : 'violet',
        state: lit?.process === p && lit.fd === s.fd ? 'active' : undefined,
      });
      links.push({
        id: `${id} opens`,
        from: id,
        to: `description ${s.description}`,
      });
    }
  for (const [n, offset] of offsets)
    blocks.push({
      id: `description ${n}`,
      deck: 'files',
      col: n - 1,
      label: String(offset),
      tone: 'amber',
    });
  return { chapter, text, decks, blocks, links, ask };
}

export const scene: Scene = {
  title: 'Descriptors that share one position',
  note: 'The steps of fds.c, run by the tested model. The number on an amber cube is its offset in data.txt. cx marks a descriptor with close-on-exec; 0 to 2 are left out.',
  chapters: ['open and dup', 'A child reads', 'close and exec'],
  frames: [
    frame(
      0,
      1,
      null,
      { process: 'P1', fd: 3 },
      'open returns 3, the lowest free number. It points to a description: this open of the file, at offset 0.',
    ),
    frame(
      0,
      2,
      null,
      { process: 'P1', fd: 4 },
      'dup(3) returns 4. No second open: both numbers point to the same description.',
    ),
    frame(
      0,
      3,
      null,
      { process: 'P1', fd: 5 },
      'Opening data.txt again gives 5 and a new description, with an offset of its own.',
      {
        question: 'P1 reads 5 bytes through 3. Whose offset moves?',
        options: ['Only 3’s', '3’s and 4’s', 'All three'],
        answer: '3’s and 4’s',
        why: 'The offset belongs to the description, and 3 and 4 share one.',
      },
    ),
    frame(
      0,
      4,
      null,
      { process: 'P1', fd: 3 },
      'Description #1 is at 5, so 3 and 4 both continue from there. 5 is still at the start.',
    ),
    frame(
      1,
      5,
      'P2',
      null,
      'fork copies the table, not the descriptions. The child’s arrows end at the same cubes.',
      {
        question: 'The child reads 3 bytes through its 4. Does P1 notice?',
        options: ['Yes', 'No'],
        answer: 'Yes',
        why: 'Both processes point to the same description, so they share its offset.',
      },
    ),
    frame(
      1,
      6,
      'P2',
      { process: 'P2', fd: 4 },
      'The offset is now 8, for the child and for P1 alike.',
    ),
    frame(
      2,
      7,
      null,
      null,
      'The child is gone, and P1 closes 3. Description #1 stays, because 4 still points to it.',
      {
        question: 'P1 opens the file once more. Which number does it get?',
        options: ['3', '6'],
        answer: '3',
        why: 'open always returns the lowest number that is free.',
      },
    ),
    frame(
      2,
      8,
      null,
      { process: 'P1', fd: 3 },
      '3 again, but with a new description at offset 0. The same number, not the same open.',
    ),
    frame(
      2,
      9,
      'P3',
      null,
      'Another child, about to exec another program. It starts with copies of all three.',
    ),
    frame(
      2,
      10,
      'P3',
      null,
      'exec closes the one marked close-on-exec. The new program inherits 3 and 4, whether it expects them or not.',
    ),
  ],
};

// The lesson's second scene: the same six events on a reader-writer lock
// under two policies, from the tested model.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { RW_EXAMPLE, rwlock, type Policy } from './semaphore';

const POLICIES: Policy[] = ['prefer readers', 'prefer writers'];
const THREADS = ['R1', 'R2', 'R3', 'W'];
export const runs = POLICIES.map((policy) => rwlock(RW_EXAMPLE, policy));
const decks: Deck[] = [
  { id: 'outside', x: 0, y: 0, cols: 4, label: 'Outside', tone: 'blue' },
  {
    id: 'inside',
    x: 0,
    y: 2.9,
    cols: 3,
    label: 'Holding the lock',
    tone: 'teal',
  },
  { id: 'queue', x: 4.4, y: 2.9, cols: 2, label: 'Waiting', tone: 'rose' },
];
const SEAT: Record<string, number> = { R1: 0, R2: 1, R3: 2, W: 0 };
function frame(
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const s = runs[chapter]![k];
  const queued = s?.queued ?? [];
  const inside = [...(s?.readers ?? []), ...(s?.writer ? [s.writer] : [])];
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: THREADS.map((name, i): Block => ({
      id: name,
      deck: inside.includes(name)
        ? 'inside'
        : queued.includes(name)
          ? 'queue'
          : 'outside',
      col: inside.includes(name)
        ? SEAT[name]!
        : queued.includes(name)
          ? queued.indexOf(name)
          : i,
      label: name,
      shape: 'pawn',
      tone: name === 'W' ? 'amber' : 'blue',
      state:
        s && (s.event.thread === name || s.granted.includes(name))
          ? 'active'
          : undefined,
    })),
    stats: {
      reading: s?.readers.join(', ') || 'nobody',
      writing: s?.writer ?? 'nobody',
      waiting: queued.join(', ') || 'nobody',
    },
  };
}

export const rwScene: Scene = {
  title: 'A reader arrives while a writer waits',
  note: 'The same six events under two policies, run by the tested model. R1 to R3 read, W writes.',
  chapters: ['Prefer readers', 'Prefer writers'],
  frames: [
    frame(
      0,
      1,
      'R1 and R2 hold the lock together: reading does not disturb reading.',
    ),
    frame(0, 2, 'W wants to write. It needs the lock alone, so it waits.', {
      question: 'R3 arrives. This lock prefers readers. Where does it go?',
      options: ['In with the readers', 'Behind W'],
      answer: 'In with the readers',
      why: 'Under this policy a waiting writer does not hold up a new reader.',
    }),
    frame(0, 3, 'R3 walks past W and starts reading.'),
    frame(
      0,
      5,
      'R1 and R2 have left, but R3 still reads. As long as readers overlap, W never gets in.',
    ),
    frame(
      1,
      2,
      'The other policy, at the same point: two readers in, W waiting.',
    ),
    frame(
      1,
      3,
      'Now R3 has to queue behind W, although the lock is only being read.',
      {
        question: 'R1 and R2 leave. Who is next?',
        options: ['W', 'R3', 'Both'],
        answer: 'W',
        why: 'W came first, and a writer cannot share.',
      },
    ),
    frame(1, 4, 'R1 leaves. R2 is still reading, so W waits a little longer.'),
    frame(
      1,
      5,
      'R2 leaves and W gets the lock, alone. The price: R3 waited while the lock was only being read.',
    ),
  ],
};

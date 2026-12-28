// The lesson's third scene: a stack checks two strings of brackets. Every
// step is a step of the tested `bracketTrace`.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { BALANCED_TEXT, MISMATCH_TEXT, bracketTrace } from './model';

export const traces = [BALANCED_TEXT, MISMATCH_TEXT].map((text) => ({
  text,
  /** Where every bracket stands, also those after an error. */
  brackets: [...text].flatMap((char, index) =>
    '()[]{}'.includes(char) ? [{ char, index }] : [],
  ),
  ...bracketTrace(text),
}));

function frame(
  chapter: number,
  k: number,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const { brackets, steps } = traces[chapter]!;
  const open: number[] = [];
  const closed = new Set<number>();
  let wrong = false;
  let last: number | null = null;
  for (const step of steps.slice(0, k)) {
    last = step.index;
    if (step.action === 'push') open.push(step.index);
    else if (step.action === 'pop') {
      closed.add(open.pop()!);
      closed.add(step.index);
    } else wrong = true;
  }
  return {
    chapter,
    text,
    ask,
    decks: [
      {
        id: 'text',
        x: 0,
        y: 0,
        cols: brackets.length,
        names: brackets.map((b) => String(b.index)),
        label: 'Brackets, by index',
        tone: 'blue',
      },
      { id: 'stack', x: 1, y: 5, cols: 1, label: 'Stack', tone: 'amber' },
    ],
    blocks: brackets.map(({ char, index }, col): Block => {
      const z = open.indexOf(index);
      const clash = wrong && (index === last || index === open.at(-1));
      return {
        id: `${chapter} bracket ${index}`,
        deck: z < 0 ? 'text' : 'stack',
        col: z < 0 ? col : 0,
        z: z < 0 ? 0 : z,
        label: char,
        tone: clash ? 'rose' : z < 0 ? 'blue' : 'amber',
        state: closed.has(index)
          ? 'muted'
          : clash || index === last
            ? 'active'
            : undefined,
      };
    }),
    stats: { read: `${k} of ${brackets.length}`, open: open.length },
  };
}

export const scene: Scene = {
  title: 'The last opened closes first',
  note: `The tested checker on ${BALANCED_TEXT} and then ${MISMATCH_TEXT}. Only the brackets are drawn; every other character is skipped. A closed pair goes pale.`,
  chapters: [BALANCED_TEXT, MISMATCH_TEXT],
  frames: [
    frame(
      0,
      0,
      'Read the brackets from left to right. The stack holds those still open.',
    ),
    frame(0, 1, 'The round one opens. Push it.'),
    frame(0, 2, 'A square one opens inside it. Push it on top.'),
    frame(
      0,
      3,
      'A square one closes. The top is its partner, so pop it. The pair is done.',
    ),
    frame(0, 4, 'A curly one opens, inside the round one.'),
    frame(0, 5, 'And a square one inside that. Three are open.', {
      question: 'Which bracket is allowed to close next?',
      options: ['Round', 'Curly', 'Square'],
      answer: 'Square',
      why: 'It was opened last, so it is on top.',
    }),
    frame(0, 6, 'The square one closes.'),
    frame(0, 7, 'Then the curly one closes.'),
    frame(
      0,
      8,
      'And so does the round one. Every closer met its partner, and the stack is empty: balanced.',
    ),
    frame(1, 0, 'A second string. It has two openers and two closers.', {
      question: 'Is it balanced?',
      options: ['Yes, the numbers match', 'No'],
      answer: 'No',
      why: 'The numbers match, but the order does not. Watch the top.',
    }),
    frame(1, 1, 'The round one opens.'),
    frame(1, 2, 'The square one opens inside it.'),
    frame(
      1,
      3,
      'Now a round one closes, but the square one is on top. That is a mismatch, at index 7, and the check stops.',
    ),
  ],
};

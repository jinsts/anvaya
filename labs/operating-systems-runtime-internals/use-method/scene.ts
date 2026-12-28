// The lesson's animated scene: the dashboard's averages, then the disk's
// intervals and everybody's errors. Readings and verdicts are the model's.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { EXAMPLE, use } from './use';

export const result = use(EXAMPLE);
const SHORT = ['cpu', 'mem', 'disk', 'net'];
const pct = (x: number) => String(Math.round(x * 100));
/** A bar has one cube for every full 20%. */
export const height = (x: number) => Math.floor(x * 5 + 1e-9);
const bar = (
  id: string,
  deck: string,
  col: number,
  x: number,
  look: Partial<Block>,
): Block[] =>
  Array.from({ length: height(x) }, (_, z) => ({
    id: `${id} ${z}`,
    deck,
    col,
    z,
    label: z === height(x) - 1 ? pct(x) : '',
    ...look,
  }));

function frame(
  chapter: number,
  focus: number | null,
  errors: boolean,
  text: string,
  ask?: Frame['ask'],
): Frame {
  const decks: Deck[] = [
    {
      id: 'averages',
      x: 0,
      y: 0,
      cols: 4,
      label: 'Average busy, in %',
      names: SHORT,
      tone: 'blue',
    },
    ...(focus === null
      ? []
      : [
          {
            id: 'intervals',
            x: 0,
            y: 4.2,
            cols: 4,
            label: `${SHORT[focus]}, interval by interval`,
            names: ['1', '2', '3', '4'],
            tone: 'teal' as const,
          },
        ]),
    ...(errors
      ? [
          {
            id: 'errors',
            x: 5.6,
            y: 4.2,
            cols: 4,
            label: 'Errors',
            names: SHORT,
            tone: 'rose' as const,
          },
        ]
      : []),
  ];
  const blocks = result.checks.flatMap((c, i) =>
    bar(`average ${SHORT[i]}`, 'averages', i, c.average, {
      tone: 'blue',
      state: i === focus ? 'active' : undefined,
    }),
  );
  if (focus !== null)
    EXAMPLE[focus]!.utilization.forEach((u, i) =>
      blocks.push(
        ...bar(`interval ${i}`, 'intervals', i, u, {
          tone: u >= 1 ? 'rose' : 'teal',
        }),
      ),
    );
  if (errors)
    EXAMPLE.forEach((r, i) => {
      for (let z = 0; z < r.errors; z++)
        blocks.push({
          id: `error ${i} ${z}`,
          deck: 'errors',
          col: i,
          z,
          label: '!',
          tone: 'rose',
          state: i === focus ? 'active' : undefined,
        });
    });
  const check = focus === null ? null : result.checks[focus]!;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks,
    stats: {
      checking: focus === null ? '–' : SHORT[focus]!,
      average: check ? `${pct(check.average)}%` : '–',
      peak: check ? `${pct(check.peak)}%` : '–',
      verdict:
        !check || (check.verdict === 'errors' && !errors) ? '–' : check.verdict,
    },
  };
}

export const scene: Scene = {
  title: 'What the average hides',
  note: 'The lesson’s readings, judged by the tested model. The number on a bar is its value; it has one cube for every full 20%.',
  chapters: ['The dashboard', 'Each interval', 'Errors too'],
  frames: [
    frame(
      0,
      null,
      false,
      'This is what the dashboard shows. Nothing is near 100, and yet the service is slow.',
    ),
    frame(
      1,
      0,
      false,
      'So take the checklist and go through it, one resource at a time. The CPUs are at about half in every interval.',
    ),
    frame(1, 1, false, 'Memory is steady as well, at 62 or 63.', {
      question: 'Next, the disk, 49% on average. Is it fine?',
      options: ['Yes, half is idle', 'The average cannot say'],
      answer: 'The average cannot say',
      why: 'A short time at 100% disappears in an average.',
    }),
    frame(
      1,
      2,
      false,
      'For one whole interval, the disk was 100% busy. The average of 49 hid that completely.',
    ),
    frame(
      2,
      3,
      false,
      'A first suspect, but do not stop here. The network is hardly used.',
    ),
    frame(
      2,
      3,
      true,
      'And yet it has errors. The third question of the method finds what the first two cannot.',
    ),
  ],
};

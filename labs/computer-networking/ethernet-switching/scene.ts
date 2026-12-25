// The lesson's first scene: a switch fills its table from the frames that
// pass. Every decision and table entry is a step of the tested model's trace.
import type { Scene } from '../../../src/lib/scene';
import {
  LESSON_AGEING,
  LESSON_FRAMES,
  LESSON_PORTS,
  trace,
  type Step,
} from './model';
import { view, type Look } from './switchView';

export const steps = trace(LESSON_PORTS, LESSON_FRAMES, LESSON_AGEING);
const [aToB, bToA, cToAll, aToC, dToE, eToD] = steps as [
  Step,
  Step,
  Step,
  Step,
  Step,
  Step,
];
const show = (
  chapter: number,
  step: Step,
  at: 'arrives' | 'leaves',
  text: string,
  more: Partial<Look> = {},
) =>
  view({
    chapter,
    step,
    at,
    text,
    hosts: ['A', 'B', 'C', 'DE'],
    table: step.table,
    ...more,
  });
const ports = (out: readonly number[]) =>
  `${out.slice(0, -1).join(', ')} and ${out.at(-1)}`;

export const scene: Scene = {
  title: 'A switch learns who is where',
  note: 'The tested model of the switch with four ports. Each cube is a frame, labelled with its destination. The table has one column per port, and D and E share port 4.',
  chapters: ['An empty table', 'Learn from the sender', 'Two on one port'],
  frames: [
    show(
      0,
      aToB,
      'arrives',
      'A sends a frame to B. It comes in on port 1, so the switch notes: A is on port 1.',
      {
        ask: {
          question:
            'B is not in the table. Which ports does the frame leave by?',
          options: ['None', 'Ports 2, 3 and 4', 'All four'],
          answer: `Ports ${ports(aToB.out)}`,
          why: 'The switch cannot tell where B is, so it tries every port but the one the frame came from.',
        },
      },
    ),
    show(
      0,
      aToB,
      'leaves',
      'This is flooding. B gets its frame. C, D and E get copies too, and ignore them.',
    ),
    show(
      1,
      bToA,
      'arrives',
      'B answers. Its frame comes in on port 2, and the switch learns B.',
      {
        ask: {
          question: 'Who receives B’s answer this time?',
          options: ['A only', 'A, C, D and E'],
          answer: 'A only',
          why: 'A’s own frame taught the switch that A is on port 1.',
        },
      },
    ),
    show(
      1,
      bToA,
      'leaves',
      'It goes out of port 1 and nowhere else. The first frame was the only one that had to be flooded.',
    ),
    show(
      1,
      cToAll,
      'arrives',
      'C sends to the broadcast address, which means everyone. The switch learns C as usual.',
    ),
    show(
      1,
      cToAll,
      'leaves',
      'A broadcast always leaves by every other port, however full the table is.',
    ),
    show(
      1,
      aToC,
      'leaves',
      'A sends to C. The broadcast showed where C is, so this frame goes straight to port 3.',
    ),
    show(
      2,
      dToE,
      'arrives',
      'D sends to E. Both are on a second switch, behind port 4. This switch has not heard from E.',
    ),
    show(
      2,
      dToE,
      'leaves',
      'So it floods the frame. E already has it from the second switch, and these three copies are wasted.',
    ),
    show(
      2,
      eToD,
      'arrives',
      'E answers D. The switch learns E on port 4, where it already has D.',
      {
        ask: {
          question: 'Which port does it send this frame to?',
          options: ['Port 4', 'Ports 1, 2 and 3', 'No port'],
          answer: 'No port',
          why: 'D is on the side the frame came from.',
        },
      },
    ),
    show(
      2,
      eToD,
      'leaves',
      'None. This is filtering: the second switch has already delivered the frame, so it goes no further.',
      { lost: true },
    ),
  ],
};

// The lesson's second scene: a host moves to another port, and the switch
// finds out only when the host sends or its entry ages out. All steps come
// from the tested model's trace.
import type { Scene } from '../../../src/lib/scene';
import {
  HOSTS,
  LESSON_AGEING,
  LESSON_FRAMES,
  LESSON_PORTS,
  MOVED_FRAMES,
  trace,
  type Frame,
  type Step,
} from './model';
import { view, type Look } from './switchView';

const first = LESSON_FRAMES.length;
/** B tries twice: just after A moved, and once A's entry is too old. */
export const SILENT_FRAMES: readonly Frame[] = [
  ...MOVED_FRAMES.slice(0, first + 1),
  { at: 305, port: 2, source: HOSTS.B, destination: HOSTS.A },
];
export const moved = trace(LESSON_PORTS, MOVED_FRAMES, LESSON_AGEING);
export const silent = trace(LESSON_PORTS, SILENT_FRAMES, LESSON_AGEING);
const [lost, spoke, found] = moved.slice(first) as [Step, Step, Step];
const flooded = silent.at(-1)!;

const show = (
  chapter: number,
  text: string,
  table: Step['table'],
  more: Partial<Look> = {},
) =>
  view({
    chapter,
    text,
    table,
    hosts: ['–', 'B', 'C', 'ADE'],
    ...more,
  });

export const scene: Scene = {
  title: 'A moves, and the table does not know',
  note: `The tested model, with entries forgotten after ${LESSON_AGEING} seconds without a frame.`,
  chapters: ['A moves', 'If A speaks', 'If A stays silent'],
  frames: [
    show(
      0,
      'A unplugs from port 1 and plugs into the second switch, behind port 4. The table still says port 1.',
      moved[first - 1]!.table,
    ),
    show(
      0,
      'B sends A a frame. A has sent nothing since it moved.',
      lost.table,
      {
        step: lost,
        at: 'arrives',
        ask: {
          question: 'Where does the switch send it?',
          options: ['Port 1', 'Port 4', 'Every other port'],
          answer: `Port ${lost.out[0]}`,
          why: 'The table is all the switch knows, and nothing has corrected it.',
        },
      },
    ),
    show(
      0,
      'It goes out of port 1, where nobody is listening. The frame is lost, and nobody is told.',
      lost.table,
      { step: lost, at: 'leaves', lost: true },
    ),
    show(
      1,
      'A sends a frame of its own. It arrives on port 4, so A’s entry moves there at once.',
      spoke.table,
      { step: spoke, at: 'arrives' },
    ),
    show(1, 'B’s next frame leaves by port 4 and reaches A.', found.table, {
      step: found,
      at: 'leaves',
    }),
    show(
      2,
      'Now suppose A only listens. The table keeps saying port 1, and every frame to A is lost.',
      lost.table,
    ),
    show(
      2,
      `After ${LESSON_AGEING} seconds without a frame from A, its entry is too old and is dropped. Those of C, D and E go too. B sends again.`,
      flooded.table,
      { step: flooded, at: 'arrives' },
    ),
    show(
      2,
      'A is unknown now, so the frame is flooded, and one copy reaches A. Forgetting repaired the table.',
      flooded.table,
      { step: flooded, at: 'leaves' },
    ),
  ],
};

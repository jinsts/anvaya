// The lesson's scene: an open connection closes, and the last ACK is lost.
// Every state and segment comes from running the events through the model.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { LOST_ACK, OPEN, run, type Event, type Side } from './model';

/** The lost ACK, and then the end of the client's wait. */
export const events: Event[] = [...LOST_ACK, ['client', 'expire']];
export const steps = run(events);

const decks: Deck[] = [
  { id: 'client', x: 0, y: 0, cols: 1, label: 'Client', tone: 'blue' },
  { id: 'wire', x: 2.7, y: 0, cols: 3, label: 'On the way' },
  { id: 'server', x: 7.4, y: 0, cols: 1, label: 'Server', tone: 'teal' },
];

/** What is shown after `count` events. */
function frame(chapter: number, count: number, text: string, ask?: Ask): Frame {
  const step = steps[count - 1]!;
  const [actor, action] = step.event;
  const [client, server] = step.states;
  const end = (side: Side, label: string) => ({
    id: `${side} state`,
    deck: side,
    col: 0,
    label,
    shape: 'pawn' as const,
    tone: side === 'client' ? ('blue' as const) : ('teal' as const),
    state: label === 'CLOSED' ? ('muted' as const) : undefined,
  });
  const done = steps.slice(0, count);
  const finished = (side: Side) =>
    done.some((s) => s.event[0] === side && s.sent?.kind === 'FIN');
  const segment = action === 'lose' ? step.arrived : step.sent;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      end('client', client),
      end('server', server),
      ...(segment
        ? [
            {
              id: `segment ${steps.findIndex((s) => s.sent === segment)}`,
              deck: 'wire',
              // A lost segment got as far as the last cell.
              col: action === 'lose' ? 2 : actor === 'client' ? 0 : 2,
              label: segment.kind,
              tone:
                segment.kind === 'FIN' ? ('rose' as const) : ('amber' as const),
              state:
                action === 'lose' ? ('muted' as const) : ('active' as const),
            },
          ]
        : []),
    ],
    stats: {
      'client may send': finished('client') ? 'no' : 'yes',
      'server may send': finished('server') ? 'no' : 'yes',
    },
  };
}

const start = OPEN.length;
export const scene: Scene = {
  title: 'Two goodbyes, and a lost one',
  note: 'The tested model. The two closes match the recorded packets and the states ss listed; the loss was not recorded. A segment is drawn at the end that has just sent it.',
  chapters: [
    'The client is done',
    'The server is done',
    'The last ACK is lost',
  ],
  frames: [
    frame(0, start, 'The connection is open, and either end may send.'),
    frame(
      0,
      start + 1,
      'The client’s program closes. Its kernel sends a FIN: no more data from this side.',
      {
        question: 'Once the FIN arrives, may the server still send data?',
        options: ['Yes', 'No'],
        answer: 'Yes',
        why: 'A FIN closes only the direction it travels in.',
      },
    ),
    frame(
      0,
      start + 2,
      'The server’s kernel acknowledges the FIN and is in CLOSE-WAIT. What it waits for is its own program.',
    ),
    frame(
      0,
      start + 3,
      'The client’s FIN is confirmed. In FIN-WAIT-2 it can only wait for the server’s.',
    ),
    frame(
      1,
      start + 4,
      'The server’s program closes too, and its FIN leaves. LAST-ACK says what is still missing.',
    ),
    frame(
      1,
      start + 5,
      'The client acknowledges it. Both directions are closed, but the client stays in TIME-WAIT.',
      {
        question: 'Does the client know whether this ACK arrives?',
        options: ['Yes', 'No'],
        answer: 'No',
        why: 'Nobody acknowledges an ACK, so the client can only wait and see.',
      },
    ),
    frame(
      2,
      start + 6,
      'Suppose the ACK is lost. The server is still in LAST-ACK and cannot tell that from a slow answer.',
    ),
    frame(2, start + 7, 'Its timer runs out, and it sends the FIN again.', {
      question: 'What if the client had already forgotten the connection?',
      options: [
        'It would send the ACK anyway',
        'It would answer with a reset',
        'Nothing would come back',
      ],
      answer: 'It would answer with a reset',
      why: 'A segment for a connection nobody knows is answered with RST, and the server’s program could see an error after a clean close.',
    }),
    frame(
      2,
      start + 8,
      'The client is still there, in TIME-WAIT, and repeats the ACK.',
    ),
    frame(
      2,
      start + 9,
      'The ACK arrives, and the server has nothing left to remember.',
    ),
    frame(
      2,
      start + 10,
      'After its wait, 60 seconds on Linux, the client forgets the connection too. Only now is its port free.',
    ),
  ],
};

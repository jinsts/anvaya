// The lesson's scene: five failures, and the phase in which each request got
// stuck. The phases that passed and the diagnosis come from the tested model.
import type { Ask, Block, Frame, Scene } from '../../../src/lib/scene';
import { FAILURES } from './example';
import { PHASES, solve, type PhaseName } from './model';

const TITLES: Record<PhaseName, string> = {
  name: '1 Name',
  connect: '2 Connect',
  tls: '3 TLS',
  server: '4 Server',
  transfer: '5 Transfer',
};
const decks = PHASES.map((phase, row) => ({
  id: phase,
  x: 0,
  y: row * 2.7,
  cols: 4,
  label: TITLES[phase],
}));

function pair(
  index: number,
  before: string,
  ask: Ask,
  after: string,
): [Frame, Frame] {
  const found = solve(FAILURES[index]!.evidence);
  const stuck = PHASES.indexOf(found.phase);
  const blocks = PHASES.slice(0, stuck + 1).map((phase, row): Block => ({
    id: `${index}-${phase}`,
    deck: phase,
    col: 2,
    label: row === stuck ? '!' : 'ok',
    tone: row === stuck ? 'rose' : 'teal',
    state: row === stuck ? 'active' : undefined,
  }));
  return [
    {
      chapter: index,
      text: before,
      ask,
      decks,
      blocks: [],
      stats: { 'Look at': '?' },
    },
    {
      chapter: index,
      text: after,
      decks,
      blocks,
      stats: { 'Look at': found.component },
    },
  ];
}

export const scene: Scene = {
  title: 'Five orders that never arrive',
  note: 'Each pair of steps is one recorded failure. The diagnosis is computed by the tested model. A phase that was not needed counts as passed.',
  chapters: [
    'A name',
    'Silence',
    'A refusal',
    'After a break',
    'Half an upload',
  ],
  frames: [
    ...pair(
      0,
      'The client cannot find the shop. We ask the name server with dig, and it answers at once: “NXDOMAIN”.',
      {
        question: 'What does the quick answer tell you?',
        options: ['The name server is down', 'The name does not exist'],
        answer: 'The name does not exist',
        why: 'A name server that is down does not answer. This one said NXDOMAIN: there is no such name.',
      },
      'Somebody had written shpo.test in the settings. Not a single packet went to the shop.',
    ),
    ...pair(
      1,
      'The client says: “Connection timed out”. The capture shows a SYN, a second later another one, and nothing else.',
      {
        question: 'Is the program on the server broken?',
        options: ['Yes', 'No', 'We cannot tell'],
        answer: 'We cannot tell',
        why: 'It was never asked. No packet came back, so look at the way first, with a capture at the server.',
      },
      'A firewall on the way drops all packets to this port. The server had not seen one.',
    ),
    ...pair(
      2,
      'The client says: “No alternative certificate subject name matches”. The connection stood after one round trip.',
      {
        question: 'Who ended the connection?',
        options: ['The client', 'The server', 'A firewall'],
        answer: 'The client',
        why: 'It had received the certificate and did not accept it. The network has done all its work.',
      },
      'The client asked for pay.test, but the certificate is for shop.test. Look at the certificate, or at the name.',
    ),
    ...pair(
      3,
      'The first request is fine. After 2.5 seconds of silence, the second one on the same connection ends with ECONNRESET.',
      {
        question:
          'The capture says that the reset came from the server. Is that true?',
        options: ['Yes', 'Not necessarily'],
        answer: 'Not necessarily',
        why: 'Something on the way can write the server’s address on a reset. Only a capture at the server shows it.',
      },
      'A firewall had forgotten the silent connection. It sent the reset itself, and the server knows nothing about it.',
    ),
    ...pair(
      4,
      'An upload stops in the middle. There is no error. On the client, ss shows the timer “persist”.',
      {
        question: 'What is the client waiting for?',
        options: ['A lost segment', 'More bandwidth', 'Room at the receiver'],
        answer: 'Room at the receiver',
        why: 'This timer runs only while the receiver’s window is closed. The sender asks again and again whether it has opened.',
      },
      'The program on the server hangs and does not read. The network is fine, and so is the client.',
    ),
  ],
};

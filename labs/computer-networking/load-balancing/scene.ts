// The lesson's scene: three connections, one of them busy, and three backends.
// Every choice comes from the tested balancer.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { BY_CONNECTION, BY_REQUEST, CLIENTS, THREE } from './example';

const NUMBERS = [...new Set(CLIENTS.map((c) => c.connection))];
const TONES = ['blue', 'amber', 'violet'] as const;
const decks: Deck[] = THREE.map(({ name }, i) => ({
  id: name,
  x: 0,
  y: i * 2.7,
  cols: 7,
  label: `Backend ${name.toUpperCase()}`,
}));

/** What each backend has got after the first n requests. */
export function after(chosen: string[], n: number) {
  return THREE.map(({ name }) =>
    CLIENTS.slice(0, n).flatMap((client, i) =>
      chosen[i] === name ? [{ i, connection: client.connection }] : [],
    ),
  );
}

function frame(
  chapter: number,
  [from, n]: [number, number],
  text: string,
  ask?: Ask,
): Frame {
  const chosen = chapter === 0 ? BY_CONNECTION : BY_REQUEST;
  const got = after(chosen, n);
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: got.flatMap((requests, b) =>
      requests.map(({ i, connection }, col) => ({
        id: `request-${i}`,
        deck: THREE[b]!.name,
        col,
        label: `${NUMBERS.indexOf(connection) + 1}`,
        tone: TONES[NUMBERS.indexOf(connection)]!,
        state: i >= from ? ('active' as const) : undefined,
      })),
    ),
    stats: Object.fromEntries(
      THREE.map(({ name }, b) => [name.toUpperCase(), got[b]!.length]),
    ),
  };
}

export const scene: Scene = {
  title: 'Nine requests on three connections',
  note: 'The tested model, choosing in turns. The number on a cube is its connection. Connection 1 is a service that sends seven requests, and connections 2 and 3 send one each. All arrive in the same order in both chapters.',
  chapters: ['Layer 4: by connection', 'Layer 7: by request'],
  frames: [
    frame(
      0,
      [0, 1],
      'Connection 1 opens with its first request. The balancer chooses backend A for it.',
    ),
    frame(
      0,
      [1, 3],
      'Its second request goes to A as well. Connection 2 is new, so it gets the backend whose turn it is, B.',
    ),
    frame(
      0,
      [3, 6],
      'Connection 1 sends two more, and connection 3 opens. Now every backend has one connection.',
      {
        question: 'Connection 1 has three more requests. Where do they go?',
        options: ['One to each backend', 'All to A'],
        answer: 'All to A',
        why: 'The balancer has chosen once for this connection. It does not see that there are several requests on it.',
      },
    ),
    frame(
      0,
      [6, 9],
      'A has got seven requests, and B and C one each. The balancer is content: three connections, three backends.',
    ),
    frame(
      1,
      [0, 1],
      'The same requests again. This balancer reads HTTP, so it sees where one request ends and the following one begins.',
      {
        question:
          'The second request comes on connection 1 too. Where does it go?',
        options: ['To A again', 'To B'],
        answer: 'To B',
        why: 'On layer 7, every request is a new choice, and it is the turn of B.',
      },
    ),
    frame(
      1,
      [1, 3],
      'To B. The third one comes from connection 2 and goes to C.',
    ),
    frame(
      1,
      [3, 9],
      'Three for each backend, whichever connection they came on.',
    ),
  ],
};

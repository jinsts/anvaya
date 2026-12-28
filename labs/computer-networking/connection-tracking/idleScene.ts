// The lesson's second scene: the lost update, from the recorded connection.
// The tests check each step against nat.txt.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';

const deck = (
  id: string,
  i: number,
  label: string,
  tone: Deck['tone'],
): Deck => ({ id, x: 0.9 * i, y: 2.9 * i, cols: 3, label, tone });
const decks = [
  deck('client', 0, 'Client', 'blue'),
  deck('router', 1, 'Router', 'amber'),
  deck('server', 2, 'Server', 'teal'),
];
/** The connection as each machine remembers it. */
const knows = (id: string, state?: Block['state']): Block => ({
  id: `${id} knows`,
  deck: id,
  col: 0,
  label: 'TCP',
  tone: 'green',
  state,
});
const message = (
  id: string,
  at: string,
  label: string,
  state: Block['state'] = 'active',
): Block => ({
  id,
  deck: at,
  col: 2,
  label,
  tone: state === 'muted' ? 'rose' : 'violet',
  state,
});
function frame(
  chapter: number,
  text: string,
  entry: 0 | 1,
  blocks: Block[],
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      knows('client'),
      ...(entry ? [knows('router')] : []),
      knows('server'),
      ...blocks,
    ],
    stats: { 'router’s entry': entry ? 'yes' : 'gone' },
  };
}

export const scene: Scene = {
  title: 'The update that never came',
  note: 'From the recording, where the router forgets a connection after 2 quiet seconds instead of five days. A green cube is a machine’s own memory of the connection.',
  chapters: ['Subscribe', 'Silence', 'The update'],
  frames: [
    frame(
      0,
      'The client connects through the router and subscribes. All three machines now remember the connection.',
      1,
      [message('subscribe', 'server', 'sub')],
    ),
    frame(
      0,
      'The server confirms. The router lets it in, because it matches.',
      1,
      [message('confirm', 'client', 'ok')],
    ),
    frame(1, 'Then nothing happens for a while, which is normal.', 1, [], {
      question: 'The router’s timer runs out. What do the two ends notice?',
      options: ['The connection closes', 'Nothing'],
      answer: 'Nothing',
      why: 'The router only deletes its own note. It sends no packet to either end.',
    }),
    frame(
      1,
      'The router has forgotten. The client and the server have not.',
      0,
      [],
    ),
    frame(2, 'Now there is an update, and the server sends it.', 0, [
      message('update', 'server', 'upd'),
    ]),
    frame(
      2,
      'At the router it matches no entry, so it is dropped without a word.',
      0,
      [message('update', 'router', 'upd', 'muted')],
    ),
    frame(
      2,
      'No acknowledgement comes back, so the server sends it again, and that is dropped too.',
      0,
      [message('again', 'router', 'upd', 'muted')],
    ),
    frame(
      2,
      'The client still has an open connection and no error. It is waiting for something that cannot arrive.',
      0,
      [],
    ),
  ],
};

// The lesson's third scene: two hosts with different prefix lengths, and why
// traffic between them works one way only. The model makes each decision.
import type { Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { nextStep, parseAddress, parseCidr } from './model';

export const A = '10.20.40.7';
export const B = '10.20.64.10';
export const decide = (from: string, prefix: number, to: string) =>
  nextStep(parseCidr(`${from}/${prefix}`), parseAddress(to));

const deck = (id: string, i: number, label: string, tone: Deck['tone']) => ({
  id,
  x: 1 * i,
  y: 2.9 * i,
  cols: 3,
  label,
  tone,
});
function frame(
  chapter: number,
  wide: boolean,
  text: string,
  blocks: Block[],
  sent: string,
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    ask,
    decks: [
      deck('a', 0, `Host A, /${wide ? 16 : 18}`, wide ? 'rose' : 'blue'),
      deck('router', 1, 'Router', 'amber'),
      deck('b', 2, 'Host B, /18', 'blue'),
    ],
    blocks,
    stats: { A, B, 'last decision': sent },
  };
}
const cube = (
  id: string,
  deckId: string,
  label: string,
  state?: Block['state'],
  col = 1,
): Block => ({
  id,
  deck: deckId,
  col,
  label,
  tone: label === 'ARP' ? 'rose' : id === 'reply' ? 'violet' : 'green',
  state,
});
const said = (step: 'link' | 'router') =>
  step === 'link' ? 'a neighbour' : 'to the router';

export const scene: Scene = {
  title: 'Two prefix lengths',
  note: 'The tested model decides for each host. The two are on different links, and the router does not answer ARP requests for other machines, as some can be set to.',
  chapters: ['There', 'Not back', 'Fixed'],
  frames: [
    frame(
      0,
      true,
      'Host B has a request for A. In its /18, A is in another network, so the packet goes to the router.',
      [cube('request', 'b', 'req', 'active')],
      `B: ${said(decide(B, 18, A))}`,
    ),
    frame(
      0,
      true,
      'The router passes it on to A’s link.',
      [cube('request', 'router', 'req', 'active')],
      `B: ${said(decide(B, 18, A))}`,
    ),
    frame(
      0,
      true,
      'The request arrives. A has an answer for B.',
      [
        cube('request', 'a', 'req', undefined, 0),
        cube('reply', 'a', 'ans', 'active'),
      ],
      `B: ${said(decide(B, 18, A))}`,
      {
        question:
          'A was set to /16 by mistake. What does it do with the answer?',
        options: ['Sends it to the router', 'Looks for B on its own link'],
        answer: 'Looks for B on its own link',
        why: 'The first 16 bits of both addresses are the same, so A takes B for a neighbour.',
      },
    ),
    frame(
      1,
      true,
      'It asks its own link: who has 10.20.64.10? The router hears it, but that is not its address.',
      [cube('reply', 'a', 'ans'), cube('arp', 'router', 'ARP', 'muted')],
      `A: ${said(decide(A, 16, B))}`,
    ),
    frame(
      1,
      true,
      'B is on another link and never hears the question. No answer comes, and A’s packet is never sent.',
      [cube('reply', 'a', 'ans', 'muted')],
      `A: ${said(decide(A, 16, B))}`,
    ),
    frame(
      2,
      false,
      'Give A the same /18. Now B is in another network for A too, so the answer goes to the router.',
      [cube('reply', 'router', 'ans', 'active')],
      `A: ${said(decide(A, 18, B))}`,
    ),
    frame(
      2,
      false,
      'It reaches B. Both directions work when both hosts draw the line in the same place.',
      [cube('reply', 'b', 'ans', 'active')],
      `A: ${said(decide(A, 18, B))}`,
    ),
  ],
};

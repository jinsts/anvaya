// Draws the lesson's four machines and what is at each of them.
import type { Block, Deck, Frame } from '../../../src/lib/scene';
import { MACHINES } from './model';

const decks: Deck[] = MACHINES.map(({ name }, i) => ({
  id: name,
  x: 0.7 * i,
  y: 2.8 * i,
  cols: 3,
  label: name[0]!.toUpperCase() + name.slice(1),
  tone: name.startsWith('router') ? 'amber' : 'blue',
}));

/** A packet on a machine, labelled with its TTL. */
export const packet = (
  id: string,
  machine: string,
  ttl: number,
  state: Block['state'] = 'active',
): Block => ({
  id,
  deck: machine,
  col: 1,
  label: String(ttl),
  tone: 'green',
  state,
});

export const path = (
  chapter: number,
  text: string,
  blocks: Block[],
  stats: Frame['stats'],
  ask?: Frame['ask'],
): Frame => ({ chapter, text, decks, blocks, stats, ask });

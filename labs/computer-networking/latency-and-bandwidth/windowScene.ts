// The lesson's second scene: how much of a path a window fills. The path and
// the 16 KB window are HPBN's example; the numbers come from the tested model.
import type { Block, Frame, Scene } from '../../../src/lib/scene';
import { bdpBytes, windowLimitMbps } from './model';

export const LINK = 10;
export const RTT = 100;
export const WINDOW = 16 * 1024;
export const CELLS = 8;
export const bdp = bdpBytes(LINK, RTT);
/** Mbps with this many 16 KB windows' worth of data in flight. */
export const rate = (windows: number, link = LINK) =>
  Math.min(link, windowLimitMbps(windows * WINDOW, RTT));

function frame(
  chapter: number,
  text: string,
  windows: number,
  sent: number,
  link: number,
  ask?: Frame['ask'],
): Frame {
  return {
    chapter,
    text,
    decks: [
      {
        id: 'path',
        x: 0,
        y: 0,
        cols: CELLS,
        label: 'One round trip',
        tone: 'blue',
      },
    ],
    blocks: Array.from({ length: sent }, (_, i): Block => ({
      id: `window ${i}`,
      deck: 'path',
      col: i,
      label: '16',
      tone: 'green',
      state: 'active',
    })),
    stats: {
      link: `${link} Mbps`,
      window: `${windows * 16} KB`,
      'at most': `${rate(windows, link).toFixed(2)} Mbps`,
    },
    ask,
  };
}

export const scene: Scene = {
  title: 'Filling the path',
  note: `The tested model with the book’s example: ${LINK} Mbps and a ${RTT} ms round trip. A cube is 16 KB of data. The platform is what the ${LINK} Mbps link could send in one round trip, about ${(bdp / WINDOW).toFixed(1)} cubes.`,
  chapters: ['A small window', 'A larger window'],
  frames: [
    frame(
      0,
      'The receiver allows 16 KB without an acknowledgement. The sender sends that much, early in the round trip.',
      1,
      1,
      LINK,
      {
        question: 'What does it do with the rest of the round trip?',
        options: ['Sends more', 'Waits'],
        answer: 'Waits',
        why: 'The window is used up until the first acknowledgement returns.',
      },
    ),
    frame(
      0,
      `It waits. One small window per round trip is all that gets through: ${rate(1).toFixed(2)} Mbps on a ${LINK} Mbps link.`,
      1,
      1,
      LINK,
      {
        question: `The link is upgraded to ${LINK * 10} Mbps. How fast is the transfer now?`,
        options: [
          `${(rate(1) * 10).toFixed(1)} Mbps`,
          `${rate(1).toFixed(2)} Mbps`,
        ],
        answer: `${rate(1, LINK * 10).toFixed(2)} Mbps`,
        why: 'The window did not change, and neither did the round trip.',
      },
    ),
    frame(
      0,
      'Exactly as fast as before. The new link is only idle for longer.',
      1,
      1,
      LINK * 10,
    ),
    frame(
      1,
      'Back to the first link, with twice the window. Twice the data is in flight, so the transfer is twice as fast.',
      2,
      2,
      LINK,
    ),
    frame(1, 'Four windows’ worth fill about half of the path.', 4, 4, LINK),
    frame(
      1,
      `${8 * 16} KB is more than the bandwidth-delay product, ${(bdp / 1024).toFixed(1)} KB. The sender never has to stop, and now the link is the limit.`,
      8,
      8,
      LINK,
    ),
  ],
};

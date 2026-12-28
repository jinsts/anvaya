// The lesson's second scene: the same search with two starting points.
import type { Scene } from '../../../src/lib/scene';
import { bfs } from './model';
import { graph, searchFrame } from './scene';

export const STARTS = [0, 5];
export const run = bfs(graph, STARTS);
const frame = (
  chapter: number,
  step: number,
  text: string,
  look?: Parameters<typeof searchFrame>[5],
) => searchFrame(run, STARTS, chapter, step, text, look);

export const scene: Scene = {
  title: 'Two stones in the pond',
  note: 'The tested model, starting from 0 and 5 together. Amber vertices wait in the queue; green ones have been scanned.',
  chapters: ['Both start at 0', 'The ripples meet'],
  frames: [
    frame(0, 0, 'Both starting points go in the queue at distance 0.'),
    frame(0, 1, '0 marks its neighbours, 1 and 2.', {
      ask: {
        question: 'From 0 alone, 4 was at distance 3. What will it be now?',
        options: ['3', '2', '1'],
        answer: '1',
        why: 'The distance is now to the nearest start, and 4 is next to 5.',
      },
    }),
    frame(0, 2, '5 marks its neighbours, 6 and 4, also at distance 1.'),
    frame(1, 3, '1 reaches 3 first. It is two edges from either start.'),
    frame(
      1,
      7,
      'The other vertices find nothing new. One pass gave every reachable vertex the distance to its nearest start.',
    ),
  ],
};

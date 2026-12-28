// The lesson's scene: the same requests during three ways to stop a backend. Who gets
// which request, and what becomes of it, comes from the tested plan in deploy.ts.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import {
  AT_ONCE,
  DRAINED,
  TOO_EARLY,
  stop,
  type Plan,
  type Request,
} from './deploy';

export type Place = 'a' | 'answered' | 'lost' | 'b';
/** Where a request is at a moment, or nothing if it has not come yet. */
export function place(
  request: Request,
  plan: Plan,
  now: number,
): Place | undefined {
  if (request.arrives > now) return undefined;
  if (request.fate === 'sent elsewhere') return 'b';
  if (request.fate === 'refused') return 'lost';
  if (request.fate === 'cut off') return now < plan.exits ? 'a' : 'lost';
  return now < request.ends ? 'a' : 'answered';
}

const PLANS = [AT_ONCE, TOO_EARLY, DRAINED];
const TONES = {
  a: 'blue',
  answered: 'teal',
  lost: 'rose',
  b: 'violet',
} as const;

function decks(plan: Plan, now: number): Deck[] {
  const a =
    now < 0
      ? 'working'
      : now >= plan.exits
        ? 'ended'
        : now >= plan.closes
          ? 'closed for new ones'
          : 'working, but leaving';
  return [
    { id: 'a', x: 0, y: 0, cols: 7, label: `Backend A: ${a}` },
    { id: 'answered', x: 0, y: 2.7, cols: 7, label: 'Answered by A' },
    { id: 'lost', x: 0, y: 5.4, cols: 7, label: 'Lost' },
    { id: 'b', x: 0, y: 8.1, cols: 7, label: 'Sent to backend B' },
  ];
}

function frame(
  chapter: number,
  [before, now]: [number, number],
  text: string,
  ask?: Ask,
): Frame {
  const plan = PLANS[chapter]!;
  const requests = stop(plan);
  const at = (time: number) => requests.map((r) => place(r, plan, time));
  const was = at(before);
  const is = at(now);
  return {
    chapter,
    text,
    ask,
    decks: decks(plan, now),
    blocks: is.flatMap((deck, i) =>
      deck === undefined
        ? []
        : [
            {
              id: `request-${i + 1}`,
              deck,
              col: is.slice(0, i).filter((d) => d === deck).length,
              label: `${i + 1}`,
              tone: TONES[deck],
              state: was[i] === deck ? undefined : ('active' as const),
            },
          ],
    ),
    stats: {
      Time: `${now} ms`,
      Lost: is.filter((d) => d === 'lost').length,
    },
  };
}

export const scene: Scene = {
  title: 'Three ways to stop a backend',
  note: 'The tested plan. Backend A is told to stop at 0 ms. A new request comes every 100 ms and takes 250 ms. The balancer sends them to A until it notices, at 500 ms. The times are invented, and what B did before is not shown.',
  chapters: ['End at once', 'Close first', 'Drain first'],
  frames: [
    frame(
      0,
      [-300, -50],
      'Backend A works on requests 1 and 2. A deploy is about to replace it.',
    ),
    frame(
      0,
      [-50, 40],
      'It ends. Requests 1 and 2 are cut off, and request 3 finds nobody at the port.',
      {
        question: 'Backend B is healthy. Where does request 4 go?',
        options: ['To A', 'To B'],
        answer: 'To A',
        why: 'The balancer does not know yet that A has gone. It learns it from its checks, and they come only now and then.',
      },
    ),
    frame(
      0,
      [40, 450],
      'Request after request is sent to a backend that no longer exists.',
    ),
    frame(
      0,
      [450, 850],
      'At 500 ms the balancer has noticed, and sends the others to B. Seven requests are lost.',
    ),
    frame(
      1,
      [-50, 40],
      'Now A finishes what it has begun, but it closes its port at once. Requests 1 and 2 are safe, and request 3 is refused.',
    ),
    frame(
      1,
      [40, 850],
      'Better, but five are lost. A was polite to the old requests, and still left before the balancer knew.',
    ),
    frame(
      2,
      [-50, 40],
      'The third way: A answers health checks with “no”, and goes on working. It takes request 3 as if nothing had happened.',
      {
        question: 'When may A close its port?',
        options: ['When 1 to 3 are done', 'When no new ones come'],
        answer: 'When no new ones come',
        why: 'As long as the balancer sends requests here, somebody has to take them.',
      },
    ),
    frame(
      2,
      [40, 450],
      'Requests still come, and A serves them. Its checks have started to fail.',
    ),
    frame(
      2,
      [450, 850],
      'The balancer has taken A out, so nothing new comes. A closed at 600 ms, and the last request is done.',
    ),
    frame(2, [850, 1150], 'A has ended, and nobody has noticed the deploy.'),
  ],
};

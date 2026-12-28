// The lesson's scene: two browsers behind a CDN, and a new version of a page. Who
// has which copy, and for how long, comes from the tested chain.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { Chain, type Copy } from './chain';
import { lifetime, type Response } from './model';

export const LONG: Response = { cacheControl: 'max-age=3600', etag: true };
export const SPLIT: Response = {
  cacheControl: 'max-age=0, s-maxage=3600',
  etag: true,
};
const COL = 3;
const MINUTE = 60;

const chains = [new Chain(LONG), new Chain(SPLIT)] as const;

function frame(
  chapter: number,
  minute: number,
  what: (chain: Chain, now: number) => string | void,
  text: string,
  ask?: Ask,
): Frame {
  const chain = chains[chapter < 2 ? 0 : 1];
  const before = { ...snapshot(chain) };
  const now = minute * MINUTE;
  const from = what(chain, now) ?? 'nobody asks';
  const after = snapshot(chain);
  const label = (name: string, copy: Copy | undefined, shared: boolean) => {
    if (!copy) return `${name}: empty`;
    if (!chain.fresh(copy, shared, now)) return `${name}: has to ask`;
    const until = copy.since + lifetime(chain.response, shared)!;
    return `${name}: fresh until ${until / MINUTE} min`;
  };
  const deck = (id: string, row: number, text: string): Deck => ({
    id,
    x: 0,
    y: row * 2.7,
    cols: 7,
    label: text,
  });
  return {
    chapter,
    text,
    ask,
    decks: [
      deck('ann', 0, label('Ann', chain.browsers.get('ann'), false)),
      deck('bob', 1, label('Bob', chain.browsers.get('bob'), false)),
      deck('cdn', 2, label('CDN', chain.cdn, true)),
      deck('origin', 3, 'Origin'),
    ],
    blocks: Object.entries(after).flatMap(([place, version]) =>
      version === undefined
        ? []
        : [
            {
              id: `copy-${place}`,
              deck: place,
              col: COL,
              label: `v${version}`,
              tone: version === 1 ? ('amber' as const) : ('teal' as const),
              state:
                before[place] === version ? undefined : ('active' as const),
            },
          ],
    ),
    stats: { Time: `${minute} min`, Answer: from === 'cdn' ? 'CDN' : from },
  };
}
const snapshot = (chain: Chain): Record<string, number | undefined> => ({
  ann: chain.browsers.get('ann')?.version,
  bob: chain.browsers.get('bob')?.version,
  cdn: chain.cdn?.version,
  origin: chain.version,
});
const visit = (name: string) => (chain: Chain, now: number) =>
  chain.visit(name, now).from;

export const scene: Scene = {
  title: 'A fix that takes an hour',
  note: 'The tested chain of two caches. A copy keeps its age when it moves on: the CDN says in the field Age how old it is. The time that packets need is left out.',
  chapters: ['One hour for all', 'The fix', 'Two different limits'],
  frames: [
    frame(
      0,
      0,
      visit('ann'),
      'Ann opens a page that may be cached for an hour. It comes from the origin, and the CDN and her browser keep a copy.',
    ),
    frame(
      0,
      5,
      visit('ann'),
      'She opens it again. Her browser answers by itself, without a single packet.',
    ),
    frame(
      1,
      10,
      (chain) => chain.publish(),
      'The page has a bug, and the shop publishes version 2. The origin tells nobody.',
      {
        question: 'Bob opens the page for the first time. What does he get?',
        options: ['Version 1', 'Version 2'],
        answer: 'Version 1',
        why: 'The CDN has a copy that is still fresh, so it does not ask the origin.',
      },
    ),
    frame(
      1,
      20,
      visit('bob'),
      'Bob gets the bug from the CDN, ten minutes after the fix. His browser keeps it as well.',
    ),
    frame(
      1,
      30,
      (chain) => chain.purge(),
      'Somebody remembers the CDN and empties it. That works at once, because the CDN takes orders from the shop.',
      {
        question: 'Bob opens the page again. Is the bug gone?',
        options: ['Yes', 'No'],
        answer: 'No',
        why: 'His browser has a copy of its own, and nobody can empty the browsers of the customers.',
      },
    ),
    frame(
      1,
      31,
      visit('bob'),
      'His own browser answers. It does not even ask the CDN.',
    ),
    frame(
      1,
      61,
      visit('bob'),
      'After an hour, his copy is too old. Now he gets version 2, and Ann will too when she comes back.',
    ),
    frame(
      2,
      0,
      visit('ann'),
      'The same day with another rule: an hour for the CDN, and nothing for browsers. They keep a copy, but have to ask each time.',
    ),
    frame(
      2,
      10,
      (chain) => {
        chain.publish();
        chain.purge();
      },
      'Version 2 is published, and the CDN is emptied in the same step.',
    ),
    frame(
      2,
      11,
      visit('ann'),
      'One minute later, Ann has the fix. Her browser asked, the CDN had nothing, and the origin answered.',
    ),
  ],
};

// The lesson's scene: a resolver walks from the root down, and then answers from
// its cache. Every reply, entry and time comes from the tested resolver.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { QUERIES, ZONES } from './example';
import { Resolver, respond, type Answer } from './model';

export interface Moment {
  at: number;
  /** The zone whose server is being asked, or null at the resolver. */
  zone: string | null;
  held: string[];
  servers: number;
  answer?: Answer;
}

/** Before a query, after each server's reply, and with the answer. */
export function moments(queries: { at: number; name: string }[]): Moment[][] {
  const resolver = new Resolver();
  let servers = 0;
  return queries.map(({ at, name }) => {
    const held = () => resolver.held(at).map((h) => h.what);
    const all: Moment[] = [{ at, zone: null, held: held(), servers }];
    const steps = resolver.resolve(name, at);
    let step = steps.next();
    while (!step.done) {
      const { zone, name } = step.value;
      step = steps.next(
        respond(
          ZONES.find((z) => z.name === zone)!,
          name,
        ),
      );
      all.push({ at, zone, held: held(), servers: ++servers });
    }
    all.push({ at, zone: null, held: held(), servers, answer: step.value });
    return all;
  });
}
/** The address three times and the alias once, from the lesson's queries. */
export const ASKED = [0, 1, 2, 5].map((i) => QUERIES[i]!);
const story = moments(ASKED);

/** Every entry has a place of its own in the cache. */
const PLACES = [
  'test NS',
  'shop.test NS',
  'shop.test A',
  'www.shop.test CNAME',
];
const LABELS = ['test NS', 'shop.test NS', 'shop.test A', 'www alias'];
const APART = 2.7;
const places: Record<string, string> = {
  '.': 'root',
  test: 'test',
  'shop.test': 'shop',
};
const decks: Deck[] = [
  { id: 'home', x: 0, y: 0, cols: 1, label: 'Resolver', tone: 'blue' },
  { id: 'root', x: 2.8, y: 0, cols: 1, label: 'Root', tone: 'violet' },
  { id: 'test', x: 5.4, y: 0, cols: 1, label: 'test', tone: 'violet' },
  { id: 'shop', x: 8, y: 0, cols: 1, label: 'shop.test', tone: 'violet' },
  {
    id: 'cache',
    x: 0,
    y: 3.6,
    cols: 1 + (PLACES.length - 1) * APART,
    label: 'The resolver’s cache',
    tone: 'teal',
    open: true,
  },
];

function frame(
  chapter: number,
  query: number,
  step: number,
  text: string,
  ask?: Ask,
): Frame {
  const moment = story[query]!.at(step)!;
  const before = step === 0 ? moment.held : story[query]!.at(step - 1)!.held;
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      {
        id: 'question',
        deck: moment.zone === null ? 'home' : places[moment.zone]!,
        col: 0,
        label: '?',
        shape: 'pawn',
        tone: 'amber',
      },
      ...moment.held.map((what) => {
        const place = PLACES.indexOf(what);
        return {
          id: what,
          deck: 'cache',
          col: place * APART,
          label: LABELS[place]!,
          tone: what.endsWith('NS') ? ('violet' as const) : ('teal' as const),
          state: before.includes(what) ? undefined : ('active' as const),
        };
      }),
    ],
    stats: { 'time in s': moment.at, 'servers asked': moment.servers },
  };
}

export const scene: Scene = {
  title: 'Three questions, and then none',
  note: 'The tested resolver with invented TTLs. One server stands for each zone, and the time that a question travels is left out. NS entries say who to ask; A is an address, an alias another name (CNAME).',
  chapters: ['From the root down', 'From the cache', 'Out of date'],
  frames: [
    frame(
      0,
      0,
      0,
      'A client asks for the address of shop.test. The cache is empty. The resolver knows only where the root’s server is.',
      {
        question: 'What will the root’s server answer?',
        options: ['The address', 'Who to ask about test', 'No such name'],
        answer: 'Who to ask about test',
        why: 'The root knows the zones directly below it, and nothing about their contents.',
      },
    ),
    frame(
      0,
      0,
      1,
      'The root does not know the address. It refers the resolver to the server of test, and the resolver notes that.',
    ),
    frame(
      0,
      0,
      2,
      'The server of test does the same: it names the server of shop.test. This note may be kept for an hour.',
    ),
    frame(
      0,
      0,
      3,
      'This server has the zone itself, so it knows the address. It may be kept for 300 seconds.',
    ),
    frame(
      0,
      0,
      4,
      'The client gets the address, together with the 300 seconds. That took three questions.',
    ),
    frame(1, 1, 0, 'After 100 seconds, another client asks for shop.test.', {
      question: 'How many servers does the resolver ask?',
      options: ['None', 'One', 'Three'],
      answer: 'None',
      why: 'The entry has 200 seconds left. The client gets it with these 200, not with 300.',
    }),
    frame(
      1,
      2,
      1,
      'At 120 seconds somebody wants www.shop.test. The right server is known. It says that this is another name for shop.test, and sends the address along once more.',
    ),
    frame(
      2,
      3,
      0,
      'At 450 seconds the address has expired: 300 seconds have passed since it last came. A client asks for shop.test again.',
      {
        question: 'Which servers does the resolver need now?',
        options: ['All three again', 'Only that of shop.test'],
        answer: 'Only that of shop.test',
        why: 'The notes about who to ask live longer than the address. They are still there.',
      },
    ),
    frame(
      2,
      3,
      1,
      'One question, and a fresh address for the next 300 seconds. If it had changed, the resolver would learn it only now.',
    ),
  ],
};

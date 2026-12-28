// The lesson's scene: a request whose answer never comes, and what happens if the
// client sends it again. The orders and answers come from the tested shop.
import type { Ask, Deck, Frame, Scene } from '../../../src/lib/scene';
import { Shop, send, type Method } from './timing';

interface Try {
  method: Method;
  number?: number;
  lost?: 'request' | 'answer';
}
export interface Moment {
  attempt: Try;
  orders: number[];
  /** What the client has got back from this attempt. */
  status: number | null;
}
/** The state of one shop after each attempt. */
export function attempts(tries: Try[]): Moment[] {
  const shop = new Shop();
  return tries.map((attempt) => {
    const { method, number, lost } = attempt;
    const status = send(shop, method, number, lost);
    return { attempt, orders: [...shop.orders], status };
  });
}
/** Lost on the way there, lost on the way back, and then sent again. */
export const POSTS = attempts([
  { method: 'POST', lost: 'request' },
  { method: 'POST', lost: 'answer' },
  { method: 'POST' },
]);
export const PUTS = attempts([
  { method: 'PUT', number: 7, lost: 'answer' },
  { method: 'PUT', number: 7 },
]);

const decks: Deck[] = [
  { id: 'client', x: 0, y: 0, cols: 1, label: 'Client', tone: 'blue' },
  { id: 'way', x: 2.6, y: 0, cols: 4, label: 'On the way' },
  {
    id: 'shop',
    x: 0,
    y: 3.2,
    cols: 7,
    label: 'Orders of the shop',
    tone: 'teal',
    open: true,
  },
];

type Wire = { label: string; at: number; lost?: boolean };
function frame(
  chapter: number,
  orders: number[],
  heard: number | null,
  text: string,
  wire?: Wire,
  ask?: Ask,
  fresh = false,
): Frame {
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      {
        id: 'client-pawn',
        deck: 'client',
        col: 0,
        label: 'C',
        shape: 'pawn',
        tone: 'blue',
      },
      ...(wire
        ? [
            {
              id: 'message',
              deck: 'way',
              col: wire.at,
              label: wire.lost ? `${wire.label} lost` : wire.label,
              tone: wire.lost ? ('rose' as const) : ('amber' as const),
              state: 'active' as const,
            },
          ]
        : []),
      ...orders.map((number, i) => ({
        id: `order-${i}`,
        deck: 'shop',
        col: i * 2.7,
        label: `order ${number}`,
        tone: 'teal' as const,
        state:
          fresh && i === orders.length - 1 ? ('active' as const) : undefined,
      })),
    ],
    stats: { orders: orders.length, 'client got': heard ?? 'no answer' },
  };
}
const [gone, silent, again] = POSTS as [Moment, Moment, Moment];
const [put, repeated] = PUTS as [Moment, Moment];

export const scene: Scene = {
  title: 'Has the shop got the order?',
  note: 'The tested shop. POST adds an order, and PUT stores one under the number that the client chose. A second PUT with the same number changes nothing here.',
  chapters: ['The request is lost', 'The answer is lost', 'With a number'],
  frames: [
    frame(0, [], null, 'A client sends POST /orders on an open connection.', {
      label: 'POST',
      at: 0,
    }),
    frame(
      0,
      gone.orders,
      gone.status,
      'The connection breaks before the request arrives. The shop knows nothing of it.',
      { label: 'POST', at: 2, lost: true },
    ),
    frame(
      1,
      silent.orders,
      silent.status,
      'Another day, the request does arrive, and the shop stores the order. It sends its answer.',
      { label: '201', at: 3 },
      undefined,
      true,
    ),
    frame(
      1,
      silent.orders,
      silent.status,
      'The connection breaks before the answer arrives.',
      { label: '201', at: 1, lost: true },
      {
        question: 'What does the client know now?',
        options: [
          'The order is stored',
          'The order is not stored',
          'Neither of the two',
        ],
        answer: 'Neither of the two',
        why: 'It sees a broken connection without an answer, exactly as when the request was lost.',
      },
    ),
    frame(
      1,
      silent.orders,
      silent.status,
      'The client wants to be sure and sends the POST once more.',
      { label: 'POST', at: 0 },
      {
        question: 'How many orders will there be?',
        options: ['One', 'Two'],
        answer: 'Two',
        why: 'To the shop, this is a second order for the same thing. Nothing says that it is a repetition.',
      },
    ),
    frame(
      1,
      again.orders,
      again.status,
      'Now there are two orders. The customer sees one confirmation and gets two teapots.',
      undefined,
      undefined,
      true,
    ),
    frame(
      2,
      put.orders,
      put.status,
      'With PUT /orders/7 the client chooses the number itself. The order is stored, and the answer is lost again.',
      { label: '201', at: 1, lost: true },
      undefined,
      true,
    ),
    frame(
      2,
      repeated.orders,
      repeated.status,
      `The client sends the same PUT. Order 7 is there already, so nothing changes, and ${repeated.status} says that all is well.`,
      { label: `${repeated.status}`, at: 0 },
    ),
  ],
};

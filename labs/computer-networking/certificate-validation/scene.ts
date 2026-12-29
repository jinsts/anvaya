// The lesson's scene: a client builds a path from the shop's certificate to a
// root, and checks it. The path and the verdicts are the tested model's.
import type { Ask, Block, Deck, Frame, Scene } from '../../../src/lib/scene';
import { CASES, ROOT, check } from './example';
import { build, type Certificate } from './model';

/** Another authority that the client trusts, and that is not needed here. */
export const OTHER: Certificate = {
  ...ROOT,
  subject: 'Other CA',
  issuer: 'Other CA',
  key: 'other',
  signedBy: 'other',
};
const STORE = [OTHER, ROOT];
export const { path, trusted } = build(CASES.complete.sent, STORE);
const APART = 2.8;

const decks: Deck[] = [
  {
    id: 'sent',
    x: 0,
    y: 0,
    cols: 1 + APART,
    label: 'Sent by the server',
    tone: 'teal',
    open: true,
  },
  {
    id: 'store',
    x: 5.6,
    y: 0,
    cols: 1 + APART,
    label: 'Trust store of the client',
    tone: 'violet',
    open: true,
  },
  {
    id: 'path',
    x: 0.8,
    y: 3.6,
    cols: 1 + 2 * APART,
    label: 'The path so far',
    tone: 'green',
    open: true,
  },
];

function frame(
  chapter: number,
  found: number,
  active: Certificate[],
  text: string,
  {
    one = CASES.complete,
    checked = false,
    ask,
  }: {
    one?: (typeof CASES)['complete'];
    checked?: boolean;
    ask?: Ask;
  } = {},
): Frame {
  const result = check(one);
  const inPath = path.slice(0, found);
  const cube = (c: Certificate, deck: string, i: number): Block[] =>
    deck !== 'path' && inPath.includes(c)
      ? []
      : [
          {
            id: c.subject,
            deck,
            col: i * APART,
            label: c.subject,
            tone:
              checked && 'error' in result && path[result.at] === c
                ? 'rose'
                : STORE.includes(c)
                  ? 'violet'
                  : 'teal',
            state: active.includes(c) ? 'active' : undefined,
          },
        ];
  return {
    chapter,
    text,
    ask,
    decks,
    blocks: [
      ...one.sent.flatMap((c, i) => cube(c, 'sent', i)),
      ...STORE.flatMap((c, i) => cube(c, 'store', i)),
      ...inPath.flatMap((c, i) => cube(c, 'path', i)),
    ],
    stats: {
      today: one.today,
      verdict: !checked
        ? 'open'
        : 'error' in result
          ? result.error
          : 'accepted',
    },
  };
}

const [own, issuing, root] = path as [Certificate, Certificate, Certificate];
export const scene: Scene = {
  title: 'From a stranger to a friend',
  note: 'The tested model. Names and dates are invented, and signatures are compared by the names of their keys. A real trust store holds many roots.',
  chapters: ['Find a path', 'Check it', 'Two months later'],
  frames: [
    frame(
      0,
      0,
      [],
      'The server has sent two certificates. The client’s own list holds the roots that it trusts.',
    ),
    frame(
      0,
      1,
      [own],
      'The path starts with the server’s own certificate. It says who has signed it: Issuing CA.',
      {
        ask: {
          question:
            'Where does this client find the certificate of Issuing CA?',
          options: ['In its trust store', 'In what the server sent'],
          answer: 'In what the server sent',
          why: 'Issuing CA is an intermediate. The trust store holds the roots.',
        },
      },
    ),
    frame(
      0,
      2,
      [issuing],
      'The server has sent it along, and its key fits the signature. But the client does not know Issuing CA either.',
    ),
    frame(
      0,
      3,
      [root],
      'That one is signed by Root CA, and Root CA is in the trust store. The path has reached somebody the client trusts.',
    ),
    frame(
      1,
      3,
      [issuing, root],
      'May the signers sign? Both certificates say that their owner is a CA.',
    ),
    frame(
      1,
      3,
      [own],
      'Is it the right name? The client asked for shop.test, and the first certificate lists it.',
    ),
    frame(
      1,
      3,
      path,
      'Is today within the dates? It is, for all three. The client accepts the server.',
      {
        checked: true,
        ask: {
          question: 'On 1 August nothing on the server has changed. Accepted?',
          options: ['Yes', 'No'],
          answer: 'No',
          why: 'The shop’s certificate ends on 31 July. The path is as good as before, but the dates are not.',
        },
      },
    ),
    frame(
      2,
      3,
      [own],
      'The same path, and the first certificate has expired. One failed check is enough to refuse.',
      { one: CASES.late, checked: true },
    ),
  ],
};

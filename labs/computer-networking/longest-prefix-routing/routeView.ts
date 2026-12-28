// Draws one lookup: the client's routes as cubes named by prefix length, and
// the packet at the client or at the next hop. The tested model chooses.
import type { Block, Frame } from '../../../src/lib/scene';
import { networkOf, parseCidr, formatCidr } from '../ip-addressing/model';
import { choose, matches, type Route } from './model';

export const EXITS = ['link', '.252', '.253', '.254'];
export const exitOf = (route: Route | null) =>
  route?.via ? `.${route.via.split('.').at(-1)}` : 'link';
const length = (route: Route) => parseCidr(route.prefix).prefix;
export const nameOf = (route: Route) =>
  formatCidr(networkOf(parseCidr(route.prefix)));

export function lookup(
  chapter: number,
  routes: readonly Route[],
  to: string,
  stage: 'packet' | 'match' | 'sent',
  text: string,
  look: { ask?: Frame['ask']; fresh?: string; slots?: number } = {},
): Frame {
  const { ask, fresh, slots = 5 } = look;
  const sorted = [...routes].sort((a, b) => length(a) - length(b));
  const hold = stage === 'packet' ? [] : matches(routes, to);
  const best = choose(routes, to);
  return {
    chapter,
    text,
    ask,
    decks: [
      { id: 'client', x: 0, y: 0, cols: 1, label: 'Client', tone: 'blue' },
      {
        id: 'routes',
        x: 0.4,
        y: 2.8,
        cols: slots,
        label: 'Its routes',
        tone: 'violet',
      },
      {
        id: 'exits',
        x: 0.8,
        y: 5.6,
        cols: EXITS.length,
        names: EXITS,
        label: 'Next hop',
        tone: 'teal',
      },
    ],
    blocks: [
      ...sorted.map((route, col): Block => {
        const holds = hold.includes(route);
        return {
          id: `route ${route.prefix}`,
          deck: 'routes',
          col,
          label: `/${length(route)}`,
          tone: route.prefix === fresh ? 'rose' : holds ? 'amber' : 'violet',
          state:
            (stage === 'sent' && route === best) ||
            (stage === 'packet' && route.prefix === fresh)
              ? 'active'
              : stage !== 'packet' && !holds
                ? 'muted'
                : undefined,
        };
      }),
      {
        id: 'packet',
        deck: stage === 'sent' ? 'exits' : 'client',
        col: stage === 'sent' ? EXITS.indexOf(exitOf(best)) : 0,
        label: 'pkt',
        tone: 'green',
        state: 'active',
      },
    ],
    stats: {
      to,
      matching: stage === 'packet' ? '?' : hold.length,
      longest: stage === 'sent' && best ? nameOf(best) : '?',
    },
  };
}

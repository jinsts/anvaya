// The lesson's second scene: a lower metric does not bring the service back,
// and a longer prefix does. The tested model chooses every route.
import type { Scene } from '../../../src/lib/scene';
import type { Route } from './model';
import { lookup } from './routeView';
import { after } from './scene';

export const LOST = '10.20.5.9';
/** The VPN's route made worse and the default route left at 0. */
export const cheaper: Route[] = after.map((r) =>
  r.prefix === '10.20.0.0/16' ? { ...r, metric: 1000 } : r,
);
export const FIX = `${LOST}/32`;
export const fixed: Route[] = [...after, { prefix: FIX, via: '10.0.0.254' }];
export const NEIGHBOUR = '10.20.5.10';
const slots = 6;

export const scene: Scene = {
  title: 'Getting the service back',
  note: 'The tested model, with the VPN’s route in the table. A cube is a route, named by its prefix length; amber ones hold the destination.',
  chapters: ['Change the metric', 'Add a longer route'],
  frames: [
    lookup(
      0,
      after,
      LOST,
      'sent',
      'With the VPN connected, packets for 10.20.5.9 take its /16. The office is behind 10.0.0.254.',
      { slots },
    ),
    lookup(
      0,
      cheaper,
      LOST,
      'match',
      'Give the VPN’s route a metric of 1,000 and leave the default route at 0, which is better.',
      {
        slots,
        ask: {
          question: 'Where does the packet go now?',
          options: ['To .254, the better metric', 'Still to .253'],
          answer: 'Still to .253',
          why: 'Metrics are compared only between routes with the same prefix.',
        },
      },
    ),
    lookup(
      0,
      cheaper,
      LOST,
      'sent',
      'Still the VPN. The length decides first, and /16 is longer than /0 at any metric.',
      { slots },
    ),
    lookup(
      1,
      fixed,
      LOST,
      'packet',
      'Add a route for this one address instead: 10.20.5.9/32 through 10.0.0.254.',
      { slots, fresh: FIX },
    ),
    lookup(
      1,
      fixed,
      LOST,
      'sent',
      'The /32 is the longest match, and the service is back.',
      { slots },
    ),
    lookup(
      1,
      fixed,
      NEIGHBOUR,
      'sent',
      'Its neighbour 10.20.5.10 is not in the /32 and still takes the VPN, as it should.',
      { slots },
    ),
  ],
};

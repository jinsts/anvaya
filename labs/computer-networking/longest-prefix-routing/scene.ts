// The lesson's first scene: the same table asked about five destinations,
// before and after the VPN adds its route. The tested model chooses, and the
// tests hold its choices against the recorded ones.
import type { Scene } from '../../../src/lib/scene';
import { CLIENT, table } from './model';
import { lookup } from './routeView';

export const VPN = '10.20.0.0/16';
export const after = table(CLIENT);
export const before = after.filter((r) => r.prefix !== VPN);

export const scene: Scene = {
  title: 'The longest prefix wins',
  note: 'The tested model. Linux made the same choices with this table (the recording is at the end of the page). A cube is a route, named by its prefix length; amber ones hold the destination.',
  chapters: ['Before the VPN', 'One more route', 'Longer still', 'The rest'],
  frames: [
    lookup(
      0,
      before,
      '10.20.5.9',
      'match',
      'A packet for 10.20.5.9, before the VPN. Only the default route, /0, holds the address.',
    ),
    lookup(
      0,
      before,
      '10.20.5.9',
      'sent',
      'So it goes to the default gateway, 10.0.0.254, and the service answers.',
    ),
    lookup(
      1,
      after,
      '10.20.5.9',
      'packet',
      'Connecting the VPN adds one route: 10.20.0.0/16 through 10.0.0.253.',
      {
        fresh: VPN,
        ask: {
          question: 'Where does a packet for 10.20.5.9 go now?',
          options: ['Still to .254', 'To .253, the VPN'],
          answer: 'To .253, the VPN',
          why: 'Both routes hold the address, and 16 bits are more specific than none.',
        },
      },
    ),
    lookup(
      1,
      after,
      '10.20.5.9',
      'sent',
      'Two routes match, and /16 is longer than /0. The packet leaves through the VPN.',
    ),
    lookup(
      2,
      after,
      '10.20.70.1',
      'match',
      '10.20.70.1 is inside the VPN’s block too. Three routes hold it.',
      {
        ask: {
          question: 'Did the VPN move this service as well?',
          options: ['Yes', 'No'],
          answer: 'No',
          why: 'It already had a /18, which is longer than the VPN’s /16.',
        },
      },
    ),
    lookup(
      2,
      after,
      '10.20.70.1',
      'sent',
      'The /18 is the longest, so the packet goes to 10.0.0.252, as it did before.',
    ),
    lookup(
      2,
      after,
      '10.20.64.10',
      'match',
      'Four of the five routes hold 10.20.64.10. One of them is for this address alone.',
    ),
    lookup(
      2,
      after,
      '10.20.64.10',
      'sent',
      'Nothing is longer than a /32, so it always wins. This one leads to 10.0.0.254.',
    ),
    lookup(
      3,
      after,
      '10.0.0.2',
      'sent',
      '10.0.0.2 is in the client’s own /24. No router is needed: the packet goes out on the link.',
    ),
    lookup(
      3,
      after,
      '203.0.113.80',
      'sent',
      'Only /0 holds an address out on the internet, so it goes to the default gateway.',
    ),
  ],
};

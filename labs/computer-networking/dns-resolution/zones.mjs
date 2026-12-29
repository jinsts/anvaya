// node zones.mjs [NAME ADDRESS]...: writes the lesson's zones for the recording,
// with the address of a name changed or a new name added.
import { writeFileSync } from 'node:fs';

const shop = new Map([
  ['shop.test', { ttl: 300, addresses: ['192.0.2.10'] }],
  // Short times, so that the recording does not have to wait for minutes.
  ['api.shop.test', { ttl: 5, addresses: ['192.0.2.20'] }],
  // Forty machines behind one name.
  [
    'pool.shop.test',
    {
      ttl: 60,
      addresses: Array.from({ length: 40 }, (_, i) => `192.0.2.${101 + i}`),
    },
  ],
]);
for (let i = 2; i < process.argv.length; i += 2)
  shop.set(process.argv[i], { ttl: 5, addresses: [process.argv[i + 1]] });

const ns = (name, ttl, value) => ({ name, type: 'NS', ttl, value });
const zones = [
  { name: '.', negative: 86400, records: [ns('test', 172800, 'ns.nic.test')] },
  {
    name: 'test',
    negative: 900,
    records: [ns('shop.test', 3600, 'ns.shop.test')],
  },
  {
    name: 'shop.test',
    negative: 5,
    records: [
      { name: 'www.shop.test', type: 'CNAME', ttl: 600, value: 'shop.test' },
      ...[...shop].flatMap(([name, { ttl, addresses }]) =>
        addresses.map((value) => ({ name, type: 'A', ttl, value })),
      ),
    ],
  },
];
const servers = {
  'ns.root.test': '10.0.0.1',
  'ns.nic.test': '10.0.0.2',
  'ns.shop.test': '10.0.0.3',
};
writeFileSync('zones.json', JSON.stringify({ zones, servers }));

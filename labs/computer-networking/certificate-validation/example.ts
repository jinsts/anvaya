import { solve, type Certificate, type Result } from './model';

export const TODAY = '2026-06-01';
export const ROOT: Certificate = {
  subject: 'Root CA',
  issuer: 'Root CA',
  key: 'root',
  signedBy: 'root',
  from: '2020-01-01',
  to: '2040-01-01',
  ca: true,
};
export const ISSUING: Certificate = {
  subject: 'Issuing CA',
  issuer: 'Root CA',
  key: 'issuing',
  signedBy: 'root',
  from: '2024-01-01',
  to: '2029-01-01',
  ca: true,
};
export const SHOP: Certificate = {
  subject: 'shop.test',
  issuer: 'Issuing CA',
  key: 'shop',
  signedBy: 'issuing',
  from: '2026-05-01',
  to: '2026-07-31',
  names: ['shop.test', '*.shop.test'],
};
/** The shop's owner signs a certificate for somebody else's name. */
export const BANK: Certificate = {
  ...SHOP,
  subject: 'bank.test',
  issuer: 'shop.test',
  key: 'bank',
  signedBy: 'shop',
  names: ['bank.test'],
};

/** The lesson's cases: what is sent, the name asked for, and the day. */
export const CASES = {
  complete: { sent: [SHOP, ISSUING], name: 'shop.test', today: TODAY },
  missing: { sent: [SHOP], name: 'shop.test', today: TODAY },
  forged: { sent: [BANK, SHOP, ISSUING], name: 'bank.test', today: TODAY },
  name: { sent: [SHOP, ISSUING], name: 'eu.pay.shop.test', today: TODAY },
  late: { sent: [SHOP, ISSUING], name: 'shop.test', today: '2026-08-01' },
};
export const check = ({ sent, name, today }: (typeof CASES)['complete']) =>
  solve(sent, name, today, [ROOT]);

const say = (result: Result) =>
  'error' in result
    ? `${result.error} at ${result.at}`
    : result.path.join(' <- ');

export function chainsExample(): string {
  return Object.entries(CASES)
    .map(([title, one]) => `${title}: ${say(check(one))}`)
    .join('\n');
}

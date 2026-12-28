/** Reads dns.txt. */
import type { Entry } from './model';

/** The lines of one "# name" section. */
export function section(text: string, name: string): string[] {
  const lines = text.split('\n');
  const start = lines.indexOf(`# ${name}`);
  if (start < 0) throw new Error(`No section ${name}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .filter((line) => line !== '');
}

/** A record as dig prints it: name, TTL, class, type and value. */
export function record(line: string): Entry {
  const [name, ttl, , type, value] = line.split(' ');
  const bare = (text: string) => text.replace(/\.$/, '');
  return {
    name: bare(name!),
    ttl: Number(ttl),
    type: type as Entry['type'],
    value: bare(value!),
  };
}

export const SERVERS = {
  '.': '10.0.0.1',
  test: '10.0.0.2',
  'shop.test': '10.0.0.3',
};
/** What each authoritative server answered to the question for shop.test. */
export const referrals = (text: string) =>
  Object.entries(SERVERS).map(([zone, address]) => ({
    zone,
    address,
    records: section(text, `ask ${address} for shop.test`).map(record),
  }));

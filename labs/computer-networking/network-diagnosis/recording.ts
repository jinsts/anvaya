import type { Evidence } from './model';

/** Reads failures.txt. */
export function lines(text: string, name: string): string {
  const part = text.split(`# ${name}\n`)[1];
  if (part === undefined) throw new Error(`No section ${name}`);
  return part.split('\n#')[0]!.trimEnd();
}
/** What each recorded failure shows, without times. */
export function observed(text: string, failure: number): Partial<Evidence> {
  const own = lines(text, String(failure));
  const packets = own.split('\n').filter((line) => line.startsWith('IP '));
  const fromServer = packets.filter((line) => line.includes('> 10.0.1.2.'));
  const ms = 0;
  if (own.includes('NXDOMAIN')) return { name: { answer: 'NXDOMAIN', ms } };
  if (packets.length > 0 && packets.every((line) => line.includes('[S]')))
    return { connect: { answer: 'none', ms } };
  if (/no alternative certificate subject name matches/.test(own))
    return { tls: { answer: 'alert', reason: 'name', ms } };
  if (own.includes('ECONNRESET') && fromServer.at(-1)?.includes('[R]'))
    return {
      server: { answer: 'reset', acknowledged: false, idle: 2500, ms },
    };
  if (/timer persist\nwaits for the receiver/.test(own))
    return {
      transfer: { answer: 'none', ms, timer: 0, receiver: 1, congestion: 0 },
    };
  throw new Error(`Failure ${failure} shows nothing that we know`);
}

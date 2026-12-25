/** Reads lifecycle.txt, which lifecycle.sh recorded in network namespaces. */
import type { Kind, State } from './model';

/** The lines of one "# name" section. */
export function section(text: string, name: string): string[] {
  const lines = text.split('\n').map((line) => line.trimEnd());
  const start = lines.indexOf(`# ${name}`);
  if (start < 0) throw new Error(`No section ${name}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .filter((line) => line !== '');
}

/** ss's names. It lists no socket for a connection that is gone. */
const SS: Record<string, State> = {
  none: 'CLOSED',
  'SYN-SENT': 'SYN-SENT',
  'SYN-RECV': 'SYN-RECEIVED',
  ESTAB: 'ESTABLISHED',
  'FIN-WAIT-2': 'FIN-WAIT-2',
  'CLOSE-WAIT': 'CLOSE-WAIT',
  'TIME-WAIT': 'TIME-WAIT',
};
/** Each "label: client X, server Y" line of a section. */
export const observed = (text: string, name: string) =>
  section(text, name).flatMap((line) => {
    const match = line.match(/^(.+): client (\S+), server (\S+)$/);
    if (!match || !(match[2]! in SS)) return [];
    const [, label, client, server] = match;
    return [{ label: label!, client: SS[client!]!, server: SS[server!]! }];
  });

const KIND: Record<string, Kind> = {
  S: 'SYN',
  'S.': 'SYN-ACK',
  '.': 'ACK',
  'F.': 'FIN',
  R: 'RST',
  'R.': 'RST',
};
export const packets = (text: string, name: string) =>
  section(text, name)
    .filter((line) => line.startsWith('IP '))
    .map((line) => {
      const [, from, flags] = line.match(/^IP (\S+) > \S+ Flags \[(\S+)\]/)!;
      const number = (key: string) => {
        const found = line.match(new RegExp(`${key} (\\d+)`))?.[1];
        return found === undefined ? null : Number(found);
      };
      return {
        from: from!.startsWith('10.0.0.1.')
          ? ('client' as const)
          : ('server' as const),
        kind: KIND[flags!]!,
        seq: number('seq'),
        ack: number('ack'),
      };
    });

/** What three connections in a row from one source port gave the client, and
 * how many sockets each end then held in TIME-WAIT. */
export function onePort(text: string, order: 'close' | 'follow') {
  const lines = section(text, `one port, client: ${order}`);
  const counts = lines.at(-1)!.match(/client (\d+), server (\d+)/)!;
  return {
    results: lines.slice(0, -1).map((line) => line.replace('client: ', '')),
    client: Number(counts[1]),
    server: Number(counts[2]),
  };
}

/** Seconds of TIME-WAIT left on the client just after the close. */
export const timeWaitLeft = (text: string) =>
  Number(text.match(/timewait,(\d+)sec/)![1]);

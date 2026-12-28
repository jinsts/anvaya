/** Reads handshakes.txt. */
import { section } from '../socket-backlog/recording';

export interface Said {
  from: 'client' | 'server';
  what: string;
  bytes?: number;
}

/** The lines "client …" and "server …" of a section. */
function lines(text: string, name: string): Said[] {
  return section(text, name).flatMap((line) => {
    const found = /^(client|server) (\S+)(?: (\d+) bytes)?$/.exec(line);
    if (!found) return [];
    const [, from, what, bytes] = found;
    return {
      from: from as Said['from'],
      what: what!,
      ...(bytes && { bytes: Number(bytes) }),
    };
  });
}

/** The handshake messages as the client saw them. */
export const messages = lines;
/** The records as someone on the way saw them. */
export const onTheWay = (text: string, name: string) =>
  lines(text, `${name}, on the way`);

/** What followed "name: " in a section. */
export function said(text: string, name: string, label: string): string {
  const line = section(text, name).find((l) => l.startsWith(`${label}: `));
  if (!line) throw new Error(`No ${label} in ${name}`);
  return line.slice(label.length + 2);
}

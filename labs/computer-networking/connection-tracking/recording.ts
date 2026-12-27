/** Reads nat.txt, which nat.sh recorded in network namespaces. */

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

/** tcpdump prints `address.port`; the lesson writes `address:port`. */
const endpoint = (text: string) => text.replace(/\.([^.]+)$/, ':$1');

export function packets(text: string, name: string) {
  return section(text, name).map((line) => {
    const [, from, to, flags] = line.match(
      /^IP (\S+) > (\S+): Flags \[(\S+)\]/,
    )!;
    const length = Number(line.match(/length (\d+)$/)![1]);
    const seq = line.match(/seq (\S+?),/)?.[1] ?? null;
    return {
      from: endpoint(from!),
      to: endpoint(to!),
      flags: flags!,
      seq,
      length,
    };
  });
}

/** Each entry's two directions: as the host sent it, and as replies come. */
export function trackedConnections(text: string) {
  return section(text, 'tracked connections').map((line) => {
    const all = (key: string) =>
      [...line.matchAll(new RegExp(` ${key}=(\\S+)`, 'g'))].map((m) => m[1]!);
    const [src, replySrc] = all('src');
    const [dst, replyDst] = all('dst');
    const [sport, replySport] = all('sport');
    const [dport, replyDport] = all('dport');
    return {
      state: line.match(/ ([A-Z_]{4,}) src=/)![1]!,
      host: `${src}:${sport}`,
      remote: `${dst}:${dport}`,
      replyFrom: `${replySrc}:${replySport}`,
      replyTo: `${replyDst}:${replyDport}`,
    };
  });
}

/** The kernel's default idle times, in seconds. */
export const defaultTimeouts = (text: string) =>
  Object.fromEntries(
    section(text, 'default timeouts').map((line) => {
      const [name, seconds] = line.split(' ');
      return [name!, Number(seconds)];
    }),
  );

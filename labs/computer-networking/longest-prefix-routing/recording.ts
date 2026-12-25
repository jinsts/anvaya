/** Reads routes.txt, which routes.sh recorded in network namespaces. */
import type { Route } from './model';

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

/** `ip route show`: a prefix or "default", then "via" a router if any. */
export const recordedRoutes = (text: string): Route[] =>
  section(text, 'ip route show').map((line) => {
    const prefix = line.split(' ')[0]!;
    const via = line.match(/ via (\S+)/)?.[1];
    return {
      prefix:
        prefix === 'default'
          ? '0.0.0.0/0'
          : prefix.includes('/')
            ? prefix
            : `${prefix}/32`,
      ...(via ? { via } : {}),
    };
  });

/** `ip route get`: where the kernel sends a packet to each destination. */
export const recordedChoices = (text: string) =>
  section(text, 'ip route get').map((line) => ({
    to: line.split(' ')[0]!,
    via: line.match(/ via (\S+)/)?.[1] ?? null,
  }));

/** The probes and the report each one got back. */
export const recordedProbes = (text: string) => {
  const lines = section(text, 'probes').map((line) => {
    const [, ttl, from, to, what] = line.match(
      /^ttl (\d+): (\S+) > (\S+): (.*)$/,
    )!;
    return { ttl: Number(ttl), from: from!, to: to!, what: what! };
  });
  const probes = lines.filter((l) => l.what.startsWith('UDP'));
  const reports = lines.filter((l) => l.what.startsWith('ICMP'));
  return probes.map((probe, i) => ({
    ttl: probe.ttl,
    to: probe.to.split('.').slice(0, 4).join('.'),
    reportFrom: reports[i]!.from,
    expired: reports[i]!.what.includes('time exceeded'),
  }));
};

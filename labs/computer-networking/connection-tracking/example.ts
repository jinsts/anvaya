import { tell } from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function trackingExample(): string {
  return tell()
    .map(({ packet: p, verdict, table }) => {
      const result = verdict.forwarded
        ? `${verdict.from} > ${verdict.to}`
        : `dropped, ${verdict.reason}`;
      return `${p.at} s, ${p.on}: ${p.from} > ${p.to} => ${result} (${table.length} tracked)`;
    })
    .join('\n');
}

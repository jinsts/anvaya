import { solve } from './model';
import request from './request.json';

/** The recorded request, without the lookup of the name. */
export const CONNECTION = solve(
  request.packets.filter((p) => p.flags !== ''),
)[0]!;

export function captureExample(): string {
  const { connect, sent, received, repeated, pause, end } = CONNECTION;
  return [
    `connected after ${connect!.toFixed(2)} ms`,
    `${sent} bytes sent, ${received} received, ${repeated} packets repeated`,
    `longest pause ${pause!.ms.toFixed(0)} ms, ended by the ${pause!.by}`,
    end,
  ].join('\n');
}

import {
  CLIENT,
  LESSON_EVENTS,
  LESSON_TIMEOUT,
  multicastMac,
  solicitedNode,
  trace,
  type Event,
  type Frame,
} from './model';

const describe = (e: Event) =>
  e.kind === 'send'
    ? `packet for ${e.to}`
    : `ARP ${e.op} from ${e.senderIp} (${e.senderMac}) for ${e.targetIp}`;
const frame = (f: Frame) =>
  f.kind === 'request'
    ? `broadcast who-has ${f.targetIp}`
    : f.kind === 'reply'
      ? `reply to ${f.to}`
      : `data to ${f.to}`;

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function resolutionExample(): string {
  const steps = trace(CLIENT, LESSON_TIMEOUT, LESSON_EVENTS);
  const lines = steps.map((s) => {
    const sent = s.frames.length ? s.frames.map(frame).join(', ') : 'nothing';
    const cache = s.cache.map((e) => `${e.ip}=${e.mac.slice(-2)}`).join(' ');
    return `${s.event.at}s ${describe(s.event)}: sends ${sent}; cache ${cache || 'empty'}`;
  });
  const target = 'fd00::2';
  const group = solicitedNode(target);
  return [
    ...lines,
    `IPv6 ${target}: ask ${group} at ${multicastMac(group)}`,
  ].join('\n');
}

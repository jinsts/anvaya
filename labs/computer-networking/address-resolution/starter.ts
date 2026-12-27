// Implement the contract in contracts.ts before consulting model.ts.
type Host = { ip: string; mac: string };
type Entry = { ip: string; mac: string; seen: number };
type Event =
  | { at: number; kind: 'send'; to: string }
  | {
      at: number;
      kind: 'arp';
      op: 'request' | 'reply';
      senderIp: string;
      senderMac: string;
      targetIp: string;
    };
type Frame = { kind: string; to: string; ip?: string; targetIp?: string };

export function solve(
  host: Host,
  timeout: number,
  events: Event[],
  initial: Entry[] = [],
): { frames: Frame[][]; cache: Entry[] } {
  void host;
  void timeout;
  void events;
  void initial;
  throw new Error('Implement your attempt');
}

/** How a server finds the connection of a packet, and how long setups take. */
export type Reply = 'found' | 'not found' | 'found, new address';

/** TCP knows a connection by its addresses, QUIC by an ID in the packet. */
export class Server {
  /** The key of each connection, and where its answers go. */
  readonly tcp = new Set<string>();
  readonly quic = new Map<number, string>();
  /** Addresses that have shown that they can receive. */
  readonly checked = new Set<string>();

  open(from: string, id: number) {
    this.tcp.add(from);
    this.quic.set(id, from);
    this.checked.add(from);
  }
  receiveTcp(from: string): Reply {
    return this.tcp.has(from) ? 'found' : 'not found';
  }
  receiveQuic(from: string, id: number): Reply {
    const known = this.quic.get(id);
    if (known === undefined) return 'not found';
    this.quic.set(id, from);
    return known === from ? 'found' : 'found, new address';
  }
  /** The client has sent back the random value that went to this address. */
  answerToChallenge(from: string) {
    this.checked.add(from);
  }
}

export interface Setup {
  name: string;
  /** Round trips that have to be over before the request can leave. */
  before: { what: string; trips: number }[];
}
export const SETUPS: Setup[] = [
  {
    name: 'TCP and TLS 1.3',
    before: [
      { what: 'TCP', trips: 1 },
      { what: 'TLS', trips: 1 },
    ],
  },
  { name: 'QUIC', before: [{ what: 'QUIC, TLS', trips: 1 }] },
  { name: 'QUIC, 0-RTT', before: [] },
];
/** Round trips until the first byte of the answer, without the server's work. */
export const firstByte = (setup: Setup) =>
  setup.before.reduce((sum, step) => sum + step.trips, 0) + 1;

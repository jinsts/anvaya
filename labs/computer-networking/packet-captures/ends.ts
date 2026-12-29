// An order and its answer, seen at both ends, while the way loses one packet.
// The client repeats the order until an answer comes.
export type Kind = 'order' | 'answer';
export interface Seen {
  kind: Kind;
  /** 0 for the first try, 1 for the second. */
  attempt: number;
}
export function bothEnds(lost: Kind): { client: Seen[]; server: Seen[] } {
  const client: Seen[] = [];
  const server: Seen[] = [];
  for (let attempt = 0; ; attempt++) {
    client.push({ kind: 'order', attempt });
    if (attempt === 0 && lost === 'order') continue;
    server.push({ kind: 'order', attempt });
    server.push({ kind: 'answer', attempt });
    if (attempt === 0 && lost === 'answer') continue;
    client.push({ kind: 'answer', attempt });
    return { client, server };
  }
}

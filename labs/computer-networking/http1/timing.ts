/**
 * Two small models for the lesson: when the files of a page arrive, and what a
 * shop has in its books after a request or its answer was lost.
 */
export interface File {
  name: string;
  /** Milliseconds that the server needs before it answers. */
  work: number;
}
export interface Bar extends File {
  connection: number;
  /** When the client turns to this file. */
  start: number;
  /** When it sends the request, after a handshake if there is one. */
  sent: number;
  end: number;
}

/**
 * Loads files that are all wanted at time 0, each on the connection that is free
 * first. An answer takes one round trip and the server's work; sizes are left
 * out. A handshake takes one round trip.
 */
export function load(
  files: File[],
  connections: number,
  roundTrip: number,
  reuse = true,
): Bar[] {
  const free: number[] = Array.from({ length: connections }, () => 0);
  const opened = new Set<number>();
  return files.map((file) => {
    const start = Math.min(...free);
    const connection = free.indexOf(start);
    const sent = reuse && opened.has(connection) ? start : start + roundTrip;
    opened.add(connection);
    const end = sent + roundTrip + file.work;
    free[connection] = end;
    return { ...file, connection, start, sent, end };
  });
}

export type Method = 'POST' | 'PUT';
/** A shop's orders: POST adds one, PUT stores one under the client's number. */
export class Shop {
  readonly orders: number[] = [];
  private next = 1;
  handle(method: Method, number?: number): 201 | 204 {
    if (method === 'PUT' && this.orders.includes(number!)) return 204;
    this.orders.push(method === 'PUT' ? number! : this.next++);
    return 201;
  }
}
/** Sends one request. Returns the status, or null if either message is lost. */
export function send(
  shop: Shop,
  method: Method,
  number?: number,
  lost?: 'request' | 'answer',
): number | null {
  if (lost === 'request') return null;
  const status = shop.handle(method, number);
  return lost === 'answer' ? null : status;
}

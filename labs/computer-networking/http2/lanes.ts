/**
 * When the packets of several answers leave the server on one connection, and
 * when the client may use them if one is lost.
 */
export interface Work {
  name: string;
  /** The slot in which the server has the answer ready. */
  ready: number;
  /** How many packets it takes. A slot is the time to send one. */
  packets: number;
}
export interface Packet {
  name: string;
  slot: number;
}

/**
 * One packet for each slot. "in order" is HTTP/1.1: one answer after the other,
 * as requested. "in turn" is HTTP/2: every answer that is ready gets its turn.
 */
export function send(work: Work[], how: 'in order' | 'in turn'): Packet[] {
  const left = work.map((w) => ({ ...w }));
  const sent: Packet[] = [];
  for (let slot = 0; left.some((w) => w.packets > 0); slot++) {
    const open = left.filter((w) => w.packets > 0);
    const next =
      how === 'in order'
        ? [open[0]!].find((w) => w.ready <= slot)
        : open.find((w) => w.ready <= slot);
    if (!next) continue;
    next.packets--;
    sent.push({ name: next.name, slot });
    if (how === 'in turn') left.push(left.splice(left.indexOf(next), 1)[0]!);
  }
  return sent;
}

/**
 * The slot in which TCP hands each packet to the program. The path takes no
 * time. The lost packet comes `repair` slots later, and everything after it has
 * to wait, because TCP delivers bytes only in order.
 */
export function overTcp(
  packets: Packet[],
  lost: number | null,
  repair: number,
) {
  let earliest = 0;
  return packets.map((packet, i) => {
    earliest = Math.max(earliest, packet.slot + (i === lost ? repair : 0));
    return { ...packet, usable: earliest };
  });
}
/** When the last packet of an answer can be used. */
export const finished = (
  packets: { name: string; usable: number }[],
  name: string,
) => Math.max(...packets.filter((p) => p.name === name).map((p) => p.usable));

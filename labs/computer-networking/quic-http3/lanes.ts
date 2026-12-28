/** When each packet can be used if only its own stream has to be in order. */
import { overTcp, type Packet } from '../http2/lanes';
import { PHOTOS } from '../http2/example';

/** The slots as on the page before. The lost data come `repair` slots later. */
export function overQuic(
  packets: Packet[],
  lost: number | null,
  repair: number,
) {
  const earliest = new Map<string, number>();
  return packets.map((packet, i) => {
    const usable = Math.max(
      earliest.get(packet.name) ?? 0,
      packet.slot + (i === lost ? repair : 0),
    );
    earliest.set(packet.name, usable);
    return { ...packet, usable };
  });
}

export const LOST = 1;
export const REPAIR = 12;
export const BOTH = [
  { name: 'HTTP/2 over TCP', packets: overTcp(PHOTOS, LOST, REPAIR) },
  { name: 'HTTP/3 over QUIC', packets: overQuic(PHOTOS, LOST, REPAIR) },
];

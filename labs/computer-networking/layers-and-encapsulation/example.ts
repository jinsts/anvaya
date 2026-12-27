import {
  ETHERNET_MTU,
  IPV6_HEADER,
  LESSON_HEADERS,
  TCP_HEADER,
  encapsulate,
  onTheWire,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function layersExample(): string {
  const write = encapsulate(3000, ETHERNET_MTU, LESSON_HEADERS);
  const tiny = encapsulate(10, ETHERNET_MTU, LESSON_HEADERS);
  const plain = { ...LESSON_HEADERS, transport: TCP_HEADER };
  const v6 = { ...LESSON_HEADERS, network: IPV6_HEADER };
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const { link, network, transport } = write.overhead;
  return [
    `3,000 bytes, MTU ${ETHERNET_MTU}, Ethernet + IPv4 + TCP with timestamps: up to ${write.maxPayload} per segment`,
    `segments ${write.segments.map((s) => s.payload).join(' + ')}; frames ${write.segments.map((s) => s.frame).join(', ')}`,
    `headers ${link} link + ${network} network + ${transport} transport = ${link + network + transport} bytes; efficiency ${pct(write.efficiency)}`,
    `without timestamps: up to ${encapsulate(1, ETHERNET_MTU, plain).maxPayload} (the SYN's MSS); over IPv6, with timestamps: ${encapsulate(1, ETHERNET_MTU, v6).maxPayload}`,
    `a 10-byte message: frame ${tiny.segments[0]!.frame}, efficiency ${pct(tiny.efficiency)}`,
    `a full frame on the wire, with preamble and CRC: ${onTheWire(write.segments[0]!)} bytes`,
  ].join('\n');
}

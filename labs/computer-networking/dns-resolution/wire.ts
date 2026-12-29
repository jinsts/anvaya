/**
 * The few parts of the DNS message format (RFC 1035, section 4) that the lab's
 * servers need. Names are written out in full; real servers shorten repeated
 * ones, and their readers have to follow the references.
 */
import type { Entry } from './model.ts';

export type Type = Entry['type'] | 'SOA';
const NUMBERS: Record<Type, number> = { A: 1, NS: 2, CNAME: 5, SOA: 6 };
const nameOf = (type: number) =>
  (Object.keys(NUMBERS) as Type[]).find((t) => NUMBERS[t] === type);
export const CODES = { NOERROR: 0, SERVFAIL: 2, NXDOMAIN: 3 };

export interface RR {
  name: string;
  type: Type;
  ttl: number;
  /** For an SOA, the seconds that a negative answer may be kept. */
  value: string;
}
export interface Message {
  id: number;
  /** Set in an answer. */
  response?: boolean;
  /** The server has the zone itself. */
  authoritative?: boolean;
  /** The answer did not fit. */
  truncated?: boolean;
  recursionDesired?: boolean;
  recursionAvailable?: boolean;
  code?: number;
  question: { name: string; type: number };
  answer?: RR[];
  authority?: RR[];
  additional?: RR[];
}

const u16 = (n: number) => Buffer.from([n >> 8, n & 255]);
const u32 = (n: number) => Buffer.concat([u16(n >>> 16), u16(n & 65535)]);
const name = (text: string) =>
  Buffer.concat([
    ...(text === '.' ? [] : text.split('.')).map((label) =>
      Buffer.concat([Buffer.from([label.length]), Buffer.from(label)]),
    ),
    Buffer.from([0]),
  ]);

function data({ type, value }: RR): Buffer {
  if (type === 'A') return Buffer.from(value.split('.').map(Number));
  if (type !== 'SOA') return name(value);
  // Only the last of an SOA's numbers matters here.
  const numbers = [1, 7200, 900, 1209600, Number(value)].map(u32);
  return Buffer.concat([name('ns.invalid'), name('admin.invalid'), ...numbers]);
}

export function encode(message: Message): Buffer {
  const sections = [message.answer, message.authority, message.additional].map(
    (section) => section ?? [],
  );
  const flags =
    (message.response ? 0x8000 : 0) |
    (message.authoritative ? 0x0400 : 0) |
    (message.truncated ? 0x0200 : 0) |
    (message.recursionDesired ? 0x0100 : 0) |
    (message.recursionAvailable ? 0x0080 : 0) |
    (message.code ?? 0);
  return Buffer.concat([
    u16(message.id),
    u16(flags),
    u16(1),
    ...sections.map((section) => u16(section.length)),
    name(message.question.name),
    u16(message.question.type),
    u16(1),
    ...sections.flat().flatMap((rr) => {
      const bytes = data(rr);
      const type = u16(NUMBERS[rr.type]);
      return [
        name(rr.name),
        type,
        u16(1),
        u32(rr.ttl),
        u16(bytes.length),
        bytes,
      ];
    }),
  ]);
}

export function decode(bytes: Buffer): Message {
  let at = 12;
  const readName = () => {
    const labels: string[] = [];
    for (let length = bytes[at++]!; length > 0; length = bytes[at++]!) {
      if (length > 63) throw new RangeError('Shortened names are not read');
      labels.push(bytes.toString('latin1', at, at + length));
      at += length;
    }
    return labels.join('.') || '.';
  };
  const read16 = () => bytes.readUInt16BE((at += 2) - 2);
  const read32 = () => bytes.readUInt32BE((at += 4) - 4);
  const flags = bytes.readUInt16BE(2);
  const question = { name: readName(), type: read16() };
  at += 2;
  const section = (count: number) => {
    const list: RR[] = [];
    for (let i = 0; i < count; i++) {
      const owner = readName();
      const type = nameOf(read16());
      at += 2;
      const ttl = read32();
      const end = read16() + at;
      if (type) {
        const value =
          type === 'A'
            ? [...bytes.subarray(at, end)].join('.')
            : type === 'SOA'
              ? String(bytes.readUInt32BE(end - 4))
              : readName();
        list.push({ name: owner, type, ttl, value });
      }
      at = end;
    }
    return list;
  };
  return {
    id: bytes.readUInt16BE(0),
    response: (flags & 0x8000) !== 0,
    authoritative: (flags & 0x0400) !== 0,
    truncated: (flags & 0x0200) !== 0,
    recursionDesired: (flags & 0x0100) !== 0,
    recursionAvailable: (flags & 0x0080) !== 0,
    code: flags & 15,
    question,
    answer: section(bytes.readUInt16BE(6)),
    authority: section(bytes.readUInt16BE(8)),
    additional: section(bytes.readUInt16BE(10)),
  };
}

export const isType = (number: number, type: Type) => NUMBERS[type] === number;
/** The number of a type, for a question. */
export const numberOf = (type: Type) => NUMBERS[type];

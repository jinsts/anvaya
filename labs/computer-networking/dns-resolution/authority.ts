// node authority.ts ADDRESS ZONE: the server of one zone, over UDP and TCP. It
// reads zones.json for every question, writes the question to ZONE.log, and
// ignores one question if there is a file called ignore-one.
import { createSocket } from 'node:dgram';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { respond, type Zone } from './model.ts';
import {
  CODES,
  decode,
  encode,
  isType,
  type Message,
  type RR,
} from './wire.ts';

interface Files {
  zones: Zone[];
  /** The address of each server that a delegation names. */
  servers: Record<string, string>;
}
const [address, zoneName] = process.argv.slice(2) as [string, string];
/** Without an agreement on more, an answer over UDP has 512 bytes at most. */
const LIMIT = 512;

function answer(query: Message): Message {
  const { zones, servers } = JSON.parse(
    readFileSync('zones.json', 'utf8'),
  ) as Files;
  const zone = zones.find((z) => z.name === zoneName)!;
  const name = query.question.name.toLowerCase();
  const base: Message = {
    id: query.id,
    response: true,
    recursionDesired: query.recursionDesired,
    question: query.question,
  };
  const glue = (records: RR[]) =>
    records
      .filter((r) => r.type === 'NS')
      .map((r): RR => ({
        name: r.value,
        type: 'A',
        ttl: r.ttl,
        value: servers[r.value]!,
      }));
  if (isType(query.question.type, 'NS') && name === zone.name) {
    const own = zones
      .flatMap((z) => z.records)
      .filter((r) => r.type === 'NS' && r.name === name);
    const list: RR[] = own.length
      ? own
      : [{ name, type: 'NS', ttl: 518400, value: 'ns.root.test' }];
    return {
      ...base,
      authoritative: true,
      answer: list,
      additional: glue(list),
    };
  }
  const reply = respond(zone, name);
  if (reply.kind === 'referral')
    return {
      ...base,
      authority: reply.records,
      additional: glue(reply.records),
    };
  const soa: RR[] = reply.missing
    ? [
        {
          name: zone.name,
          type: 'SOA',
          ttl: reply.missing.ttl,
          value: String(reply.missing.ttl),
        },
      ]
    : [];
  return {
    ...base,
    authoritative: true,
    code: reply.kind === 'NXDOMAIN' ? CODES.NXDOMAIN : CODES.NOERROR,
    answer: reply.records,
    authority: soa,
  };
}

const log = (query: Message, over: string) =>
  appendFileSync(`${zoneName}.log`, `${query.question.name} ${over}\n`);

const udp = createSocket('udp4');
udp.on('message', (bytes, from) => {
  const query = decode(bytes);
  if (existsSync('ignore-one')) {
    rmSync('ignore-one');
    return;
  }
  log(query, 'UDP');
  let reply = encode(answer(query));
  if (reply.length > LIMIT)
    reply = encode({
      id: query.id,
      response: true,
      authoritative: true,
      truncated: true,
      recursionDesired: query.recursionDesired,
      question: query.question,
    });
  udp.send(reply, from.port, from.address);
});
udp.bind(53, address);

// Over TCP, each message has its length in front, in two bytes.
createServer((socket) => {
  let held = Buffer.alloc(0);
  socket.on('error', () => {});
  socket.on('data', (chunk: Buffer) => {
    held = Buffer.concat([held, chunk]);
    while (held.length >= 2 && held.length >= 2 + held.readUInt16BE(0)) {
      const end = 2 + held.readUInt16BE(0);
      const query = decode(held.subarray(2, end));
      held = held.subarray(end);
      log(query, 'TCP');
      const reply = encode(answer(query));
      const length = Buffer.alloc(2);
      length.writeUInt16BE(reply.length);
      socket.write(Buffer.concat([length, reply]));
    }
  });
}).listen(53, address);

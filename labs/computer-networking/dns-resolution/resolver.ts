// node resolver.ts ADDRESS ROOT: the lesson's resolver on a real network. It
// asks over UDP and starts with the address of the root's server. It answers
// for addresses only, and leaves aliases out of its answers.
import { createSocket } from 'node:dgram';
import { Resolver, type Reply } from './model.ts';
import { CODES, decode, encode, numberOf, type RR } from './wire.ts';

const [address, root] = process.argv.slice(2) as [string, string];
const resolver = new Resolver();
/** The servers' addresses, as the referrals gave them. */
const servers = new Map([['.', root]]);
const now = () => performance.now() / 1000;

/** Sends one question, and again after a second without an answer. */
function ask(zone: string, name: string): Promise<Reply> {
  return new Promise((done) => {
    const socket = createSocket('udp4');
    const id = Math.floor(Math.random() * 65536);
    const query = encode({ id, question: { name, type: numberOf('A') } });
    const send = () => socket.send(query, 53, servers.get(zone)!);
    const again = setInterval(send, 1000);
    socket.on('message', (bytes) => {
      const reply = decode(bytes);
      if (reply.id !== id) return;
      clearInterval(again);
      socket.close();
      const records = (list: RR[] = []) =>
        list.filter((r) => r.type !== 'SOA') as Reply['records'];
      const answer = records(reply.answer);
      const referral = records(reply.authority);
      const soa = reply.authority!.find((r) => r.type === 'SOA');
      for (const { name: child, value } of referral) {
        const glue = reply.additional!.find((r) => r.name === value);
        if (glue) servers.set(child, glue.value);
      }
      if (soa)
        done({
          kind: reply.code === CODES.NXDOMAIN ? 'NXDOMAIN' : 'NODATA',
          records: answer,
          missing: { name: answer.at(-1)?.value ?? name, ttl: soa.ttl },
        });
      else if (answer.length) done({ kind: 'answer', records: answer });
      else done({ kind: 'referral', records: referral });
    });
    send();
  });
}

const socket = createSocket('udp4');
socket.on('message', async (bytes, from) => {
  const query = decode(bytes);
  const { name } = query.question;
  const steps = resolver.resolve(name, now());
  let step = steps.next();
  while (!step.done)
    step = steps.next(await ask(step.value.zone, step.value.name));
  const { result, ttl } = step.value;
  const left = Math.floor(ttl);
  const answer = Array.isArray(result)
    ? result.map((value): RR => ({ name, type: 'A', ttl: left, value }))
    : [];
  const missing = result === 'NXDOMAIN' || result === 'NODATA';
  const zone = name.slice(name.indexOf('.') + 1);
  const authority: RR[] = missing
    ? [{ name: zone, type: 'SOA', ttl: left, value: String(left) }]
    : [];
  const reply = encode({
    id: query.id,
    response: true,
    recursionDesired: query.recursionDesired,
    recursionAvailable: true,
    code:
      result === 'NXDOMAIN'
        ? CODES.NXDOMAIN
        : result === 'SERVFAIL'
          ? CODES.SERVFAIL
          : CODES.NOERROR,
    question: query.question,
    answer,
    authority,
  });
  socket.send(reply, from.port, from.address);
});
socket.bind(53, address);

// A machine between client and server: node tap.mjs PORT SERVER_PORT [change|replay]
// It has no keys. It prints every TLS record it passes on: who sent it, its
// type, and the messages that it can read.
import { statSync } from 'node:fs';
import { connect, createServer } from 'node:net';
const [port, target, mode] = process.argv.slice(2);
const HANDSHAKE = 22;
const READABLE = {
  1: 'ClientHello',
  2: 'ServerHello',
  4: 'NewSessionTicket',
  11: 'Certificate',
  12: 'ServerKeyExchange',
  14: 'ServerHelloDone',
  16: 'ClientKeyExchange',
};

/** Calls `each` with every complete record of one direction. */
function records(each) {
  let rest = Buffer.alloc(0);
  return (chunk) => {
    rest = Buffer.concat([rest, chunk]);
    while (rest.length >= 5 && rest.length >= 5 + rest.readUInt16BE(3)) {
      const end = 5 + rest.readUInt16BE(3);
      each(rest.subarray(0, end));
      rest = rest.subarray(end);
    }
  };
}

/** What someone without keys can tell about a record. */
function describe(record, ciphered) {
  if (record[0] !== HANDSHAKE || ciphered) return 'encrypted';
  const names = [];
  for (let at = 5; at < record.length; at += 4 + record.readUIntBE(at + 1, 3))
    names.push(READABLE[record[at]]);
  return names.join(', ');
}

createServer((client) => {
  const server = connect(Number(target), '127.0.0.1');
  const clear = { client: [], server: [] };
  const flight = [];
  let answered = false;
  let over = false;
  const relay = (from, to) => {
    let ciphered = false;
    return records((record) => {
      if (record[0] === 20) {
        // change_cipher_spec: in TLS 1.2, whose certificate is readable, the
        // sender encrypts from here on. In TLS 1.3 it means nothing.
        ciphered = Buffer.concat(clear.server).includes('Test CA');
      } else if (!over) {
        const what = describe(record, ciphered);
        if (statSync('done').size > 0) over = true;
        else console.log(`${from} ${what}`);
        if (record[0] === HANDSHAKE && what !== 'encrypted')
          clear[from].push(record);
        if (mode === 'change' && what === 'ClientHello') {
          // The last byte of the client's random value.
          record = Buffer.from(record);
          record[5 + 4 + 2 + 31] ^= 1;
        }
      }
      if (from === 'server') answered = true;
      else if (!answered) flight.push(Buffer.from(record));
      if (to.writable) to.write(record);
    });
  };
  client.on('data', relay('client', server));
  server.on('data', relay('server', client));
  client.on('error', () => {});
  server.on('error', () => {});
  // The goodbyes on both sides may cross; they are not part of the record.
  client.on('close', () => server.end());
  server.on('close', () => {
    client.end();
    const all = Buffer.concat([...clear.client, ...clear.server]);
    const readable = (text) => (all.includes(text) ? 'readable' : 'not seen');
    console.log(`name asked for: ${readable('shop.test')}`);
    console.log(`certificate: ${readable('Test CA')}`);
    if (mode !== 'replay') return process.exit();
    // The same bytes once more, on a connection of its own. Its end follows
    // them, so that the server reads everything first.
    const again = connect(Number(target), '127.0.0.1');
    again.end(Buffer.concat(flight));
    again.on('error', () => {});
    again.resume().on('close', () => {
      console.log(`sent again: ${flight.length} records of the client`);
      process.exit();
    });
  });
}).listen(Number(port), '127.0.0.1');

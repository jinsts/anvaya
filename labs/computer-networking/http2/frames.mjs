// node frames.mjs PORT PATH...: asks for all paths at once on one HTTP/2 connection, and
// prints every frame of the answers: stream, type, length and the end flag.
import { connect } from 'node:net';

const [port, ...paths] = process.argv.slice(2);
const TYPES = { 0: 'DATA', 1: 'HEADERS', 3: 'RST_STREAM', 4: 'SETTINGS' };
/** RFC 9113, section 4.1: nine bytes and then the payload. */
function frame(type, flags, stream, payload = Buffer.alloc(0)) {
  const head = Buffer.alloc(9);
  head.writeUIntBE(payload.length, 0, 3);
  head[3] = type;
  head[4] = flags;
  head.writeUInt32BE(stream, 5);
  return Buffer.concat([head, payload]);
}
/** A field whose name has this number in the table that both sides know. */
const field = (index, value) =>
  Buffer.concat([Buffer.from([index, value.length]), Buffer.from(value)]);
const request = (path) =>
  Buffer.concat([
    Buffer.from([0x82, 0x86]), // :method GET, :scheme http
    field(0x04, path),
    field(0x01, 'shop.test'),
  ]);

const socket = connect(Number(port), '127.0.0.1');
socket.write(
  Buffer.concat([
    Buffer.from('PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n'),
    frame(4, 0, 0),
    ...paths.map((path, i) => frame(1, 5, 2 * i + 1, request(path))),
  ]),
);
let held = Buffer.alloc(0);
let open = paths.length;
socket.on('data', (data) => {
  held = Buffer.concat([held, data]);
  while (held.length >= 9 && held.length >= 9 + held.readUIntBE(0, 3)) {
    const length = held.readUIntBE(0, 3);
    const [type, flags] = [held[3], held[4]];
    const stream = held.readUInt32BE(5);
    held = held.subarray(9 + length);
    // An empty SETTINGS with this flag says "understood".
    if (type === 4 && !(flags & 1)) socket.write(frame(4, 1, 0));
    if (stream === 0) continue;
    const end = type < 2 && flags & 1;
    console.log(
      `${stream} ${TYPES[type] ?? type} ${length}${end ? ' end' : ''}`,
    );
    if (end && --open === 0) socket.end();
  }
});

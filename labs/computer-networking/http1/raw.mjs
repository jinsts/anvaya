// node raw.mjs BYTES: sends the bytes (with \r\n written out) on one connection, and
// prints what comes back, one line of text for each line.
import { connect } from 'node:net';

const socket = connect(80, '127.0.0.1');
socket.write(process.argv[2].replaceAll('\\r\\n', '\r\n'));
let text = '';
socket.on('data', (data) => (text += data));
socket.on('error', () => {});
socket.on('close', () => {
  console.log(text.replaceAll('\r\n', '\\r\\n\n').trimEnd());
});

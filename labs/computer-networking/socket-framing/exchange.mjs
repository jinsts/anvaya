// node exchange.mjs MODE COUNT: sends messages to the relay one at a time and
// prints how long each answer took, in milliseconds. `two` writes the length
// and the message separately, `nodelay` too but with TCP_NODELAY, and `one`
// joins them into one write.
import { connect } from 'node:net';
import { performance } from 'node:perf_hooks';
const [mode, count] = process.argv.slice(2);
const message = Buffer.from(JSON.stringify({ text: 'x'.repeat(100) }));
const length = Buffer.alloc(4);
length.writeUInt32BE(message.length);
const frame = length.length + message.length;
const times = [];
let started = 0;
let received = 0;
const socket = connect(8080, '10.0.0.2', () => {
  socket.setNoDelay(mode === 'nodelay');
  send();
});
function send() {
  started = performance.now();
  if (mode === 'one') return socket.write(Buffer.concat([length, message]));
  socket.write(length);
  socket.write(message);
}
socket.on('data', (chunk) => {
  received += chunk.length;
  if (received < frame) return;
  received = 0;
  times.push((performance.now() - started).toFixed(2));
  if (times.length < Number(count)) return send();
  console.log(mode, times.join(' '));
  socket.destroy();
});

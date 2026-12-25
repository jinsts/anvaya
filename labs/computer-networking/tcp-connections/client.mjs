// node client.mjs PORT ACTION [FILE]: connects to the server, waits until
// FILE exists if one is named, then acts: `close` closes, `abort` resets and
// `follow` closes only after the server has.
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
const [port, action, file] = process.argv.slice(2);
const socket = connect({
  port: Number(port),
  host: '10.0.0.2',
  allowHalfOpen: true,
});
socket.on('error', (error) => console.log(`client: ${error.code}`));
socket.on('close', (failed) => failed || console.log(`client: ${action}`));
socket.resume();
socket.on('connect', () => {
  if (action === 'follow') return socket.on('end', () => socket.end());
  const timer = setInterval(() => {
    if (file && !existsSync(file)) return;
    clearInterval(timer);
    if (action === 'abort') socket.resetAndDestroy();
    else socket.end();
  }, 10);
});

// node pool.mjs PORT KEEP QUIET: a pool of one connection. It sends a message, waits
// for QUIET ms, and sends another. It closes a connection after KEEP ms without use.
import { connect } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { FrameReader, frame } from './model.ts';

const [port, keep, quiet] = process.argv.slice(2).map(Number);
let idle;
let opened = 0;

async function open() {
  const socket = connect(port, '127.0.0.1');
  await new Promise((resolve) => socket.once('connect', resolve));
  opened++;
  // The other side has closed: do not use it again.
  socket.on('close', () => {
    if (idle === socket) idle = undefined;
  });
  socket.on('error', () => {});
  return socket;
}

async function send(text) {
  const used = idle !== undefined;
  const socket = idle ?? (await open());
  idle = undefined;
  clearTimeout(socket.limit);
  const reader = new FrameReader(100);
  const result = await new Promise((resolve) => {
    socket.once('error', (error) => resolve(error.code));
    socket.on('data', function read(chunk) {
      if (reader.push(chunk).length === 0) return;
      socket.off('data', read);
      resolve('answered');
    });
    socket.write(frame(Buffer.from(text)));
  });
  if (result === 'answered') {
    idle = socket;
    socket.limit = setTimeout(() => socket.destroy(), keep);
  }
  return `${used ? 'used' : 'new'} connection, ${result}`;
}

console.log(`first: ${await send('one')}`);
await sleep(quiet);
console.log(`second: ${await send('two')}`);
console.log(`connections opened: ${opened}`);
process.exit();

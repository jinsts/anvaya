// Plays a script of calls with both ends in this process:
// node packets.mjs PORT 'client write 5' 'server close' ...
import { once } from 'node:events';
import { connect, createServer } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
const [port, ...steps] = process.argv.slice(2);
// Neither end reads or ends by itself.
const quiet = { allowHalfOpen: true, pauseOnConnect: true };
const listener = createServer(quiet).listen(Number(port), '127.0.0.1');
await once(listener, 'listening');
const client = connect({
  port: Number(port),
  host: '127.0.0.1',
  allowHalfOpen: true,
});
client.pause();
const [[server]] = await Promise.all([
  once(listener, 'connection'),
  once(client, 'connect'),
]);
const ends = { client, server };
for (const end of [client, server]) end.on('error', () => {});
for (const step of steps) {
  const [name, call, bytes] = step.split(' ');
  const end = ends[name];
  if (call === 'write') end.write(Buffer.alloc(Number(bytes)));
  if (call === 'shutdown') end.end();
  if (call === 'close') end.destroy();
  if (call === 'read') {
    end.resume();
    await Promise.race([once(end, 'data'), once(end, 'end')]);
    end.pause();
  }
  await sleep(20); // what it sent arrives before the next step
}
process.exit();

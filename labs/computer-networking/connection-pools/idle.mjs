// node idle.mjs PORT MS: relay, but it closes a connection that is idle for MS.
import { relay } from './relay.ts';

const [port, idle] = process.argv.slice(2).map(Number);
relay()
  .on('connection', (socket) => socket.setTimeout(idle, () => socket.destroy()))
  .listen(port, '127.0.0.1');

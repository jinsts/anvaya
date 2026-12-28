// Clients that wait for an answer:
// node wait.mjs ADDRESS PORT IDLE|- DEADLINE|- (both in milliseconds)
import { connect } from 'node:net';
const [host, port, idle, deadline] = process.argv.slice(2);
let bytes = 0;
const finish = (why) => {
  // How many bytes came before a limit depends on the machine's speed.
  console.log(why === 'answer complete' ? `${why}, ${bytes} bytes` : why);
  process.exit();
};
const socket = connect({ host, port: Number(port) });
socket.on('data', (chunk) => (bytes += chunk.length));
socket.on('end', () => finish('answer complete'));
socket.write(Buffer.from([0, 0, 0, 1, 65]));
// Starts again with every byte that arrives.
if (idle !== '-')
  socket.setTimeout(Number(idle), () => finish('gave up, idle timeout'));
// Starts once.
if (deadline !== '-')
  setTimeout(() => finish('gave up, deadline'), Number(deadline));

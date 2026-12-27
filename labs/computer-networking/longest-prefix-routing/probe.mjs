// Sends one datagram for each TTL given, to a UDP port nobody listens on.
import { createSocket } from 'node:dgram';
const [address, ...ttls] = process.argv.slice(2);
const socket = createSocket('udp4');
socket.bind(() => send(ttls.map(Number)));
function send([ttl, ...rest]) {
  if (ttl === undefined) return socket.close();
  socket.setTTL(ttl);
  socket.send('probe', 7, address, () => setTimeout(() => send(rest), 100));
}

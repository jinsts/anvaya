// Send one UDP datagram of "hi" from port 4001 to HOST:4000.
import { createSocket } from 'node:dgram';
const s = createSocket('udp4');
s.bind(4001, () => s.send('hi', 4000, process.argv[2], () => s.close()));

// relay: a small TCP service. It reads messages, each behind its length, and
// sends each one back.
import { createServer } from 'node:net';
import { FrameReader, frame } from './model.ts';

export const relay = (limit = 65_536) =>
  createServer((socket) => {
    const reader = new FrameReader(limit);
    socket.on('data', (chunk: Buffer) => {
      try {
        for (const message of reader.push(chunk)) socket.write(frame(message));
      } catch {
        // After a refused length, nothing says where the next message starts.
        socket.destroy();
      }
    });
    socket.on('error', () => {});
  });

// node relay.ts ADDRESS PORT [BACKLOG]
const [address, port, backlog] = process.argv.slice(2);
if (process.argv[1]?.endsWith('relay.ts'))
  relay().listen({
    host: address,
    port: Number(port),
    backlog: Number(backlog ?? 511),
  });

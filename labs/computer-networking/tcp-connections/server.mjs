// Closes each connection after the client has; on 8080 only once server.go
// exists. On 8083 it closes first, at once.
import { existsSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
for (const port of [8080, 8081, 8082, 8083])
  createServer({ allowHalfOpen: true }, (socket) => {
    socket.on('error', (error) =>
      writeFileSync('server.txt', `server: ${error.code}\n`),
    );
    socket.resume();
    if (port === 8083) return socket.end();
    socket.on('end', () => {
      const timer = setInterval(() => {
        if (port === 8080 && !existsSync('server.go')) return;
        clearInterval(timer);
        socket.end();
      }, 10);
    });
  }).listen(port, '10.0.0.2');

// Answers every GET with a body of the requested size, on 10.0.0.2:8080.
import { createServer } from 'node:http';
const size = Number(process.argv[2]);
const body = Buffer.alloc(size, 'x');
const server = createServer((_request, response) => {
  response.writeHead(200, { 'content-length': size });
  response.end(body);
});
server.listen(8080, '10.0.0.2');

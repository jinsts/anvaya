// node server.mjs: a small shop on port 80. It writes every request to requests.log
// with the number of its connection. It does the first order to arrive for each
// address, but then closes the connection instead of answering.
import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

const log = (line) => appendFileSync('requests.log', `${line}\n`);
const orders = [];
const seen = new Set();
let connections = 0;

const server = createServer((request, response) => {
  response.sendDate = false;
  const { method, url, socket } = request;
  log(`connection ${socket.number}: ${method} ${url}`);
  request.resume();
  request.on('end', () => {
    if (url === '/slow')
      return setTimeout(() => {
        log('ready: /slow');
        response.end('slow\n');
      }, 300);
    if (url === '/stock') {
      // The length is not known yet, so Node sends chunks.
      response.write('cups=');
      return setTimeout(() => response.end('12'), 50);
    }
    if (url.startsWith('/orders') && method !== 'GET') {
      const number =
        method === 'PUT' ? url.split('/')[2] : `${orders.length + 1}`;
      const known = orders.includes(number);
      if (!known) orders.push(number);
      if (!seen.has(url)) {
        seen.add(url);
        return socket.destroy();
      }
      response.statusCode = known ? 204 : 201;
      return response.end();
    }
    if (url === '/orders') return response.end(`orders: ${orders.join(' ')}\n`);
    response.setHeader('Content-Type', 'text/plain');
    log(`ready: ${url}`);
    response.end(`${url.slice(1)}\n`);
  });
});
server.on('connection', (socket) => {
  socket.number = ++connections;
});
server.listen(80, '127.0.0.1');

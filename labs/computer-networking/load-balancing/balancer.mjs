// node balancer.mjs PORT LAYER HOW BACKEND_PORT...: a load balancer. HOW is "turns" or
// "least". On layer 4 it copies bytes, and on layer 7 it passes on requests.
import { Agent, createServer as createHttp, request as ask } from 'node:http';
import { connect, createServer as createTcp } from 'node:net';

const [port, layer, how, ...ports] = process.argv.slice(2);
const backends = ports.map((p) => ({ port: Number(p), load: 0 }));
let last = -1;
/** Among equals, the first one after the last choice. */
function choose() {
  const order = backends.map(
    (_, k) => backends[(last + 1 + k) % backends.length],
  );
  const best =
    how === 'turns'
      ? order[0]
      : order.reduce((a, b) => (b.load < a.load ? b : a));
  last = backends.indexOf(best);
  best.load++;
  return best;
}

function copyBytes(client) {
  const backend = choose();
  const server = connect(backend.port, '127.0.0.1');
  client.pipe(server);
  server.pipe(client);
  client.on('error', () => server.destroy());
  server.on('error', () => client.destroy());
  server.on('close', () => backend.load--);
}

const agent = new Agent({ keepAlive: true });
function passOn(request, response) {
  const backend = choose();
  const headers = { ...request.headers };
  // This field is only for the connection to the client.
  delete headers.connection;
  headers.forwarded = `for=${request.socket.remoteAddress}`;
  const { method, url: path } = request;
  const onward = ask(
    { agent, host: '127.0.0.1', port: backend.port, method, path, headers },
    (answer) => {
      response.writeHead(answer.statusCode, answer.headers);
      answer.pipe(response);
      answer.on('end', () => backend.load--);
    },
  );
  request.pipe(onward);
}
(layer === '4' ? createTcp(copyBytes) : createHttp(passOn)).listen(
  Number(port),
  '127.0.0.1',
);

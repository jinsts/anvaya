// Two GET requests, one after the other, over one kept-alive connection.
import { Agent, get } from 'node:http';
const agent = new Agent({ keepAlive: true, maxSockets: 1 });
const fetch = () =>
  new Promise((resolve, reject) =>
    get({ host: '10.0.0.2', port: 8080, path: '/', agent }, (response) => {
      let bytes = 0;
      response.on('data', (chunk) => (bytes += chunk.length));
      response.on('end', () => resolve(bytes));
    }).on('error', reject),
  );
const first = await fetch();
const second = await fetch();
console.log(`# client received ${first} and ${second} bytes`);
agent.destroy();

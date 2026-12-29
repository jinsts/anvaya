// node keep.mjs MS: two requests on one connection, MS apart.
import { Agent, get } from 'node:http';
// Node's agent would ask after a second whether the other side still lives, and
// so keep the firewall's entry alive. A minute is too late for that.
const agent = new Agent({
  keepAlive: true,
  keepAliveMsecs: 60_000,
  maxSockets: 1,
});
const ask = (then) =>
  get({ host: '10.0.0.2', path: '/prices', agent }, (response) => {
    response.resume().on('end', () => {
      console.log(`answer ${response.statusCode}`);
      then();
    });
  }).on('error', (error) => {
    console.log(`error ${error.code}`);
    agent.destroy();
  });
ask(() => setTimeout(ask, Number(process.argv[2]), () => agent.destroy()));

import {
  CLIENT,
  DESTINATIONS,
  LOST_ADDRESS,
  MACHINES,
  SERVER_ADDRESS,
  follow,
  matches,
  table,
} from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function routingExample(): string {
  const routes = table(CLIENT);
  const journey = (to: string, ttl: number) => {
    const j = follow(MACHINES, 'client', to, ttl);
    return `TTL ${ttl} to ${to}: ${j.outcome} after ${j.hops.length} machines, report from ${j.from}`;
  };
  return [
    ...DESTINATIONS.map((to) => {
      const found = matches(routes, to);
      return `${to}: ${found.length} match, longest ${found[0]!.prefix} ${found[0]!.via ? `via ${found[0]!.via}` : 'on the link'}`;
    }),
    ...[1, 2, 3].map((ttl) => journey(SERVER_ADDRESS, ttl)),
    journey(LOST_ADDRESS, 64),
  ].join('\n');
}

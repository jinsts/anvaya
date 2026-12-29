import { serve, solve, type Balancer, type Event } from './model';

export const THREE = [{ name: 'a' }, { name: 'b' }, { name: 'c' }];
const balancer = (layer: 4 | 7, how: Balancer['how']): Balancer => ({
  layer,
  how,
  backends: THREE,
});

/** One busy client with a single connection, and two that ask only once. */
export const CLIENTS: Event[] = [
  'busy',
  'busy',
  'phone',
  'busy',
  'busy',
  'laptop',
  'busy',
  'busy',
  'busy',
].map((connection, at) => ({ at, connection, takes: 1 }));

export const BY_CONNECTION = solve(balancer(4, 'round robin'), CLIENTS);
export const BY_REQUEST = solve(balancer(7, 'round robin'), CLIENTS);

export function balancingExample(): string {
  const count = (chosen: string[]) =>
    THREE.map(
      ({ name }) => `${name} ${chosen.filter((c) => c === name).length}`,
    ).join(', ');
  return `layer 4: ${count(BY_CONNECTION)}\nlayer 7: ${count(BY_REQUEST)}`;
}

/** A report that takes long, then quick requests, one in each slot. */
export const MIXED = [8, 1, 1, 1, 1, 1, 1].map((takes, at) => ({
  at,
  takes,
  connection: `client ${at}`,
}));
export const TURNS = serve(solve(balancer(7, 'round robin'), MIXED), MIXED);
export const LEAST = serve(solve(balancer(7, 'least busy'), MIXED), MIXED);
/** The longest time that a quick request waited. */
export const longestWait = (bars: typeof TURNS) =>
  Math.max(...bars.slice(1).map((b) => b.starts - b.arrives));

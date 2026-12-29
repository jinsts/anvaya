import { expect, it } from 'vitest';
import type { Balancer, Event } from './model';

export function contracts(
  solve: (balancer: Balancer, events: Event[]) => string[],
) {
  const names = (text: string) =>
    text.split(' ').map((b) => {
      const [name, weight] = b.split(':');
      return weight ? { name: name!, weight: Number(weight) } : { name: name! };
    });
  const request = (
    at: number,
    connection: string,
    takes = 10,
    session?: string,
  ): Event => ({ at, connection, takes, session });
  /** Events in a row, 100 ms apart, each on a connection of its own. */
  const apart = (n: number, takes = 10) =>
    Array.from({ length: n }, (_, i) => request(i * 100, `n${i}`, takes));

  it('unseen case 1', () => {
    // In turns, for each request, whatever connection it comes on.
    const events = [0, 1, 2, 3, 4].map((i) => request(i * 5, 'only', 50));
    expect(
      solve({ layer: 7, how: 'round robin', backends: names('x y') }, events),
    ).toEqual(['x', 'y', 'x', 'y', 'x']);
  });
  it('unseen case 2', () => {
    // A connection stays where it is until it closes.
    const events: Event[] = [
      request(0, 'p'),
      request(10, 'q'),
      request(20, 'p'),
      request(30, 'q'),
      request(40, 'p'),
      { at: 50, connection: 'p', closes: true },
      request(60, 'p'),
      request(70, 'q'),
    ];
    expect(
      solve({ layer: 4, how: 'round robin', backends: names('x y z') }, events),
    ).toEqual(['x', 'y', 'x', 'y', 'x', 'z', 'y']);
  });
  it('unseen case 3', () =>
    // A weight counts in every round.
    expect(
      solve(
        { layer: 7, how: 'round robin', backends: names('x:1 y:3') },
        apart(9),
      ),
    ).toEqual(['x', 'y', 'y', 'y', 'x', 'y', 'y', 'y', 'x']));
  it('unseen case 4', () =>
    // Least busy counts the requests that are still running.
    expect(
      solve({ layer: 7, how: 'least busy', backends: names('x y') }, [
        request(0, 'm', 500),
        request(100, 'm', 50),
        request(200, 'm', 50),
        request(210, 'm', 400),
        request(500, 'm', 50),
        request(505, 'm', 50),
      ]),
    ).toEqual(['x', 'y', 'y', 'x', 'y', 'x']));
  it('unseen case 5', () => {
    // On layer 4, least busy counts connections, not work.
    const events: Event[] = [
      request(0, 'p', 9000),
      request(1, 'q', 1),
      request(2, 'q', 1),
      { at: 10, connection: 'q', closes: true },
      request(20, 'r', 1),
      request(30, 's', 1),
      { at: 40, connection: 'p', closes: true },
      request(50, 't', 1),
    ];
    expect(
      solve({ layer: 4, how: 'least busy', backends: names('x y') }, events),
    ).toEqual(['x', 'y', 'y', 'y', 'x', 'y']);
  });
  it('unseen case 6', () => {
    // A session comes back to its backend, but only if the balancer can see it.
    const events = [
      request(0, '1', 10, 'ann'),
      request(100, '2', 10, 'bob'),
      request(200, '3', 10, 'ann'),
      request(300, '4', 10),
      request(400, '5', 10, 'bob'),
      request(500, '6', 10, 'eve'),
    ];
    const run = (layer: 4 | 7, sticky: boolean) =>
      solve(
        { layer, how: 'round robin', backends: names('x y z'), sticky },
        events,
      ).join('');
    expect(run(7, true)).toBe('xyxzyx');
    expect(run(7, false)).toBe('xyzxyz');
    expect(run(4, true)).toBe('xyzxyz');
  });
  it('unseen case 7', () =>
    // Twice the weight may carry twice as many at the same time.
    expect(
      solve({ layer: 7, how: 'least busy', backends: names('x:2 y') }, [
        request(0, 'k', 900),
        request(1, 'k', 900),
        request(2, 'k', 900),
        request(3, 'k', 900),
        request(4, 'k', 900),
        request(5, 'k', 900),
      ]),
    ).toEqual(['x', 'y', 'x', 'y', 'x', 'x']));
  it('unseen case 8', () => {
    const run = (backends: Balancer['backends'], events: Event[]) =>
      solve({ layer: 7, how: 'round robin', backends }, events);
    expect(() => run([], [])).toThrow(RangeError);
    expect(() => run(names('x:0 y'), [])).toThrow(RangeError);
    expect(() => run(names('x:1.5'), [])).toThrow(RangeError);
    expect(() => run(names('x'), [request(5, 'p'), request(4, 'p')])).toThrow(
      RangeError,
    );
    expect(run(names('x'), [])).toEqual([]);
  });
}

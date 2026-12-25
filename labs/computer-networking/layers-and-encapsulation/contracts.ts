import { expect, it } from 'vitest';
// solve(payloadBytes, mtu, headers) cuts a message of payloadBytes into
// segments for a link whose MTU limits each packet (network header, transport
// header and payload). Every segment repeats the network and transport
// headers and has its own link header. It returns the payload of each
// segment in order (no payload still sends one empty segment), the total
// header bytes across all segments, and the efficiency: payload bytes over
// all bytes sent (0 for no payload). A size that is not an integer, a
// negative size, or an MTU that leaves no room for payload is refused with a
// RangeError.
type Headers = { link: number; network: number; transport: number };
type Solve = (
  payloadBytes: number,
  mtu: number,
  headers: Headers,
) => { segments: number[]; overhead: number; efficiency: number };
const close = (
  got: { segments: number[]; overhead: number; efficiency: number },
  want: { segments: number[]; overhead: number; efficiency: number },
) => {
  expect(got.segments).toEqual(want.segments);
  expect(got.overhead).toBe(want.overhead);
  expect(got.efficiency).toBeCloseTo(want.efficiency, 9);
};
export function contracts(solve: Solve) {
  const tcp4 = { link: 14, network: 20, transport: 20 };
  it('unseen case 1', () =>
    close(solve(1460, 1500, tcp4), {
      segments: [1460],
      overhead: 54,
      efficiency: 1460 / 1514,
    }));
  it('unseen case 2', () =>
    close(solve(1461, 1500, tcp4), {
      segments: [1460, 1],
      overhead: 108,
      efficiency: 1461 / 1569,
    }));
  it('unseen case 3', () =>
    close(solve(3000, 1500, { link: 14, network: 40, transport: 20 }), {
      segments: [1440, 1440, 120],
      overhead: 222,
      efficiency: 3000 / 3222,
    }));
  it('unseen case 4', () =>
    close(solve(100, 1500, { link: 14, network: 20, transport: 8 }), {
      segments: [100],
      overhead: 42,
      efficiency: 100 / 142,
    }));
  it('unseen case 5', () =>
    close(solve(0, 1500, { link: 14, network: 20, transport: 32 }), {
      segments: [0],
      overhead: 66,
      efficiency: 0,
    }));
  it('unseen case 6', () =>
    close(solve(10000, 9000, tcp4), {
      segments: [8960, 1040],
      overhead: 108,
      efficiency: 10000 / 10108,
    }));
  it('unseen case 7', () =>
    close(solve(50, 100, { link: 0, network: 20, transport: 20 }), {
      segments: [50],
      overhead: 40,
      efficiency: 50 / 90,
    }));
  it('unseen case 8', () => {
    expect(() => solve(10, 40, tcp4)).toThrow(RangeError);
    expect(() => solve(-1, 1500, tcp4)).toThrow(RangeError);
    expect(() => solve(10, 1500.5, tcp4)).toThrow(RangeError);
    expect(() => solve(10, 1500, { ...tcp4, network: -20 })).toThrow(
      RangeError,
    );
  });
}

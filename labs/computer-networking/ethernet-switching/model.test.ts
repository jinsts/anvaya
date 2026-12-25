import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BROADCAST,
  HOSTS,
  LESSON_AGEING,
  LESSON_FRAMES,
  LESSON_PORTS,
  MOVED_FRAMES,
  isGroup,
  nameOf,
  solve,
  stormCopies,
  trace,
  type Frame,
} from './model';
import { switchingExample } from './example';

const { A, B, C, D, E } = HOSTS;
const here = (name: string) => new URL(name, import.meta.url);
const recorded = readFileSync(here('learning.txt'), 'utf8').trim();

/** The recorded frames each bridge port sent: source, destination, bytes. */
function framesOut(text: string) {
  const out: Record<string, [string, string, number][]> = {};
  let port = '';
  for (const line of text.split('\n')) {
    const head = line.match(/^# out of port p([abc]), to [abc]$/);
    if (head) {
      port = head[1]!;
      out[port] = [];
      continue;
    }
    const m = line.match(
      /^(\S+) > (\S+), ethertype IPv4 .*: UDP, length (\d+)$/,
    );
    if (m) out[port]!.push([m[1]!, m[2]!, Number(m[3])]);
  }
  return out;
}

describe('the recorded Linux bridge', () => {
  const ageing = recorded.match(/ageing_time (\d+)\n/g)!;

  it('was set from its default to an ageing time of 200, with no spanning tree', () => {
    expect(ageing).toEqual(['ageing_time 30000\n', 'ageing_time 200\n']);
    expect(recorded.split('\n')[0]).toBe('stp_state 0');
  });

  it('sent each port exactly the frames the model forwards to it', () => {
    // a sends datagram n (n bytes) to b, and b echoes it: 1 to 3 at once,
    // 4 a second later and 5 four seconds after that. ageing_time 200 is
    // 2 seconds (hundredths of a second, not the seconds ip-link(8) says).
    const frames: Frame[] = [];
    const sizes: number[] = [];
    const times = [0, 0, 0, 1, 5];
    times.forEach((at, i) => {
      frames.push({ at, port: 1, source: A, destination: B });
      frames.push({ at, port: 2, source: B, destination: A });
      sizes.push(i + 1, i + 1);
    });
    const steps = trace(3, frames, 2);
    const model: Record<string, [string, string, number][]> = {
      a: [],
      b: [],
      c: [],
    };
    steps.forEach((s, i) => {
      for (const p of s.out)
        model['abc'[p - 1]!]!.push([
          s.frame.source,
          s.frame.destination,
          sizes[i]!,
        ]);
    });
    expect(framesOut(recorded)).toEqual(model);
    // c saw only the first datagram and the one after both entries aged out.
    expect(model.c!.map((f) => f[2])).toEqual([1, 5]);
    expect(steps.map((s) => s.decision)).toEqual([
      'flood',
      'forward',
      'forward',
      'forward',
      'forward',
      'forward',
      'forward',
      'forward',
      'flood',
      'forward',
    ]);
  });

  it('would have kept the entries if ageing_time were in seconds', () => {
    const frames: Frame[] = [0, 1, 5].flatMap((at) => [
      { at, port: 1, source: A, destination: B },
      { at, port: 2, source: B, destination: A },
    ]);
    expect(trace(3, frames, 200).filter((s) => s.out.includes(3))).toHaveLength(
      1,
    );
  });
});

describe('a learning switch', () => {
  const steps = trace(LESSON_PORTS, LESSON_FRAMES, LESSON_AGEING);

  it('traces the worked example', () => {
    expect(
      steps.map((s) => [s.decision, s.out, s.learned, s.table.length]),
    ).toEqual([
      ['flood', [2, 3, 4], 'new', 1],
      ['forward', [1], 'new', 2],
      ['broadcast', [1, 2, 4], 'new', 3],
      ['forward', [3], 'refreshed', 3],
      ['flood', [1, 2, 3], 'new', 4],
      ['filter', [], 'new', 5],
    ]);
    expect(steps.at(-1)!.table.map((e) => [nameOf(e.address), e.port])).toEqual(
      [
        ['A', 1],
        ['B', 2],
        ['C', 3],
        ['D', 4],
        ['E', 4],
      ],
    );
  });

  it('sends to the old port until a moved host speaks', () => {
    const moved = trace(LESSON_PORTS, MOVED_FRAMES, LESSON_AGEING).slice(6);
    expect(moved.map((s) => [s.decision, s.out, s.learned])).toEqual([
      ['forward', [1], 'refreshed'],
      ['forward', [2], 'moved'],
      ['forward', [4], 'refreshed'],
    ]);
  });

  it('forgets an entry once the ageing time has passed, not before', () => {
    const at = (t: number): Frame[] => [
      { at: 0, port: 1, source: A, destination: B },
      { at: 0, port: 2, source: B, destination: A },
      { at: t, port: 1, source: A, destination: B },
    ];
    expect(solve(3, at(299), 300).out.at(-1)).toEqual([2]);
    expect(solve(3, at(300), 300).out.at(-1)).toEqual([2, 3]);
    const last = trace(3, at(300), 300).at(-1)!;
    expect(last.expired).toEqual([A, B]);
    expect(last.learned).toBe('new');
  });

  it('treats any address with the group bit as everyone', () => {
    expect(isGroup(BROADCAST)).toBe(true);
    expect(isGroup('01:00:5e:00:00:fb')).toBe(true);
    expect(isGroup('33:33:00:00:00:01')).toBe(true);
    expect(isGroup(A)).toBe(false);
    const r = solve(
      3,
      [
        { at: 0, port: 2, source: B, destination: '01:00:5e:00:00:fb' },
        { at: 1, port: 1, source: A, destination: '01:00:5e:00:00:fb' },
      ],
      300,
    );
    expect(r.out).toEqual([
      [1, 3],
      [2, 3],
    ]);
  });

  it('gives card 01 and card 02 their answers', () => {
    const card: Frame[] = [
      { at: 0, port: 3, source: C, destination: A },
      { at: 1, port: 1, source: A, destination: C },
      { at: 2, port: 2, source: B, destination: C },
      { at: 400, port: 2, source: B, destination: A },
    ];
    expect(solve(3, card, 300)).toEqual({
      out: [[1, 2], [3], [3], [1, 3]],
      table: [{ address: B, port: 2, seen: 400 }],
    });
  });

  it('agrees with a simpler table on random frames', () => {
    let seed = 7;
    const next = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const hosts = [A, B, C, D, E];
    for (let t = 0; t < 300; t++) {
      const ports = 2 + Math.floor(next() * 4);
      const ageing = 1 + Math.floor(next() * 5);
      let at = 0;
      const frames: Frame[] = [];
      for (let i = 0; i < 30; i++) {
        at += Math.floor(next() * 3);
        frames.push({
          at,
          port: 1 + Math.floor(next() * ports),
          source: hosts[Math.floor(next() * 5)]!,
          destination:
            next() < 0.15 ? BROADCAST : hosts[Math.floor(next() * 5)]!,
        });
      }
      // Reference: look back through the frames instead of keeping a table.
      const want = frames.map((f, i) => {
        const others = Array.from({ length: ports }, (_, p) => p + 1).filter(
          (p) => p !== f.port,
        );
        if (f.destination === BROADCAST) return others;
        // The destination's latest frame, this one included, gives its port
        // if it came less than the ageing time ago.
        for (let j = i; j >= 0; j--) {
          const g = frames[j]!;
          if (g.source !== f.destination) continue;
          if (f.at - g.at >= ageing) return others;
          return g.port === f.port ? [] : [g.port];
        }
        return others;
      });
      expect(solve(ports, frames, ageing).out).toEqual(want);
    }
  });

  it('prints the example the lesson shows', () => {
    expect(switchingExample()).toBe(
      [
        'A → B on port 1: flood, to port 2, 3, 4; table A:1',
        'B → A on port 2: forward, to port 1; table A:1 B:2',
        'C → everyone on port 3: broadcast, to port 1, 2, 4; table A:1 B:2 C:3',
        'A → C on port 1: forward, to port 3; table A:1 B:2 C:3',
        'D → E on port 4: flood, to port 1, 2, 3; table A:1 B:2 C:3 D:4',
        'E → D on port 4: filter, sent nowhere; table A:1 B:2 C:3 D:4 E:4',
        'one broadcast in a loop of 3 switches, copies per hop: 2, 2, 2, 2, 2',
        'in 4 switches all linked: 3, 6, 12, 24, 48',
      ].join('\n'),
    );
  });
});

describe('loops', () => {
  it('lets copies die out in a tree and live forever in a loop', () => {
    expect(
      stormCopies(
        3,
        [
          [0, 1],
          [1, 2],
        ],
        0,
        4,
      ),
    ).toEqual([1, 1, 0, 0]);
    expect(
      stormCopies(
        3,
        [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        0,
        100,
      ).every((c) => c === 2),
    ).toBe(true);
    const k4 = stormCopies(
      4,
      [
        [0, 1],
        [0, 2],
        [0, 3],
        [1, 2],
        [1, 3],
        [2, 3],
      ],
      0,
      10,
    );
    expect(k4).toEqual([3, 6, 12, 24, 48, 96, 192, 384, 768, 1536]);
    // Two parallel links between two switches: the copies bounce forever.
    expect(
      stormCopies(
        2,
        [
          [0, 1],
          [0, 1],
        ],
        0,
        6,
      ),
    ).toEqual([2, 2, 2, 2, 2, 2]);
  });
});

describe('refusals', () => {
  const ok: Frame = { at: 0, port: 1, source: A, destination: B };
  it('refuses bad switches, ports, times and addresses', () => {
    expect(() => solve(1, [ok], 300)).toThrow(RangeError);
    expect(() => solve(3, [ok], 0)).toThrow(RangeError);
    expect(() => solve(3, [{ ...ok, port: 4 }], 300)).toThrow('no port 4');
    expect(() => solve(3, [{ ...ok, port: 1.5 }], 300)).toThrow(RangeError);
    expect(() => solve(3, [{ ...ok, at: 5 }, ok], 300)).toThrow(
      'must not decrease',
    );
    expect(() => solve(3, [{ ...ok, source: 'A' }], 300)).toThrow(
      'not a MAC address',
    );
    expect(() => solve(3, [{ ...ok, source: BROADCAST }], 300)).toThrow(
      'group address',
    );
    expect(() => stormCopies(2, [[0, 0]], 0, 3)).toThrow(RangeError);
    expect(solve(3, [], 300)).toEqual({ out: [], table: [] });
  });
});

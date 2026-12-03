import { expect, it, describe as group } from 'vitest';
import { flame, flameExample, hottest } from './fold';
import optimized from './profile-default.json';
import interpreted from './profile-interpreted.json';

it('prints the lesson’s expected output', () =>
  expect(flameExample()).toBe(
    '100 samples\nmain at 0, width 100, self 8\n  gc at 0, width 12, self 12\n  handle at 12, width 80, self 0\n    log at 12, width 10, self 10\n    parse at 22, width 20, self 20\n    render at 42, width 50, self 15\n      escape at 42, width 35, self 35',
  ));

it('card 01: widths, and where the CPU was', () => {
  const folded = [
    { stack: 'main;read;decode', count: 6 },
    { stack: 'main;read', count: 2 },
    { stack: 'main;write', count: 4 },
    { stack: 'main', count: 1 },
    { stack: '(idle)', count: 7 },
  ];
  const { rects } = flame(folded);
  const width = (name: string) => rects.find((r) => r.name === name)!.width;
  expect([
    width('main'),
    width('read'),
    width('decode'),
    width('write'),
  ]).toEqual([13, 8, 6, 4]);
  expect(hottest(folded, 2)).toEqual([
    { name: '(idle)', self: 7 },
    { name: 'decode', self: 6 },
  ]);
});

const share = (run: typeof optimized, test: (stack: string) => boolean) =>
  run.folded.filter((f) => test(f.stack)).reduce((a, f) => a + f.count, 0) /
  run.samples;
const leaf = (stack: string) => stack.split(';').at(-1)!;
const callees = ['renderPage', 'checksum', 'parseQuery'];

group('the recordings support what the lesson says', () => {
  it('both ran in the cloud container under the same Node', () => {
    expect(optimized.environment).toContain('not the owner');
    expect(interpreted.runtime).toBe(optimized.runtime);
  });

  it('about a quarter of each profile is the idle timer, with no stack beneath it', () => {
    for (const run of [optimized, interpreted]) {
      const idle = share(run, (s) => s === '(idle)');
      expect(idle).toBeGreaterThan(0.15);
      expect(idle).toBeLessThan(0.35);
    }
  });

  it('the default profile put more samples in main, handle and the module than in the functions they call, and shows main calling renderPage directly', () => {
    const mine = (s: string) => s.startsWith('(module)');
    const inCallers = share(
      optimized,
      (s) => mine(s) && !callees.includes(leaf(s)),
    );
    const inCallees = share(
      optimized,
      (s) => mine(s) && callees.includes(leaf(s)),
    );
    expect(inCallers).toBeGreaterThan(inCallees);
    expect(
      optimized.folded.some((f) => f.stack === '(module);main;renderPage'),
    ).toBe(true);
  });

  it('the interpreter-only profile puts nearly every busy sample under handle, with checksum the widest top edge', () => {
    const busy = share(interpreted, (s) => s.startsWith('(module)'));
    const underHandle = share(interpreted, (s) =>
      s.startsWith('(module);main;handle'),
    );
    expect(underHandle / busy).toBeGreaterThan(0.95);
    expect(hottest(interpreted.folded, 2)[0]!.name).toBe('checksum');
  });

  it('the interpreter handled far fewer requests in the same time', () => {
    const handled = (run: typeof optimized) =>
      Number(/handled (\d+)/.exec(run.output)![1]);
    expect(handled(optimized)).toBeGreaterThan(3 * handled(interpreted));
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SceneStepper, { STEP_MS } from '../../src/components/scene/SceneStepper';
import {
  describeFrame,
  fill,
  place,
  sceneProblems,
  type Scene,
} from '../../src/lib/scene';
import { between, spots } from '../../src/components/scene/layout';

const decks = [
  { id: 'from', x: 0, y: 0, cols: 2, label: 'Source', names: ['0', '1'] },
  { id: 'to', x: 0, y: 2, cols: 1, label: 'Target' },
];
const scene: Scene = {
  title: 'Move a value',
  note: 'A fixture.',
  chapters: ['Read', 'Write'],
  listings: [
    {
      title: 'Code',
      lines: [
        ['r', 'read'],
        ['w', 'write'],
      ],
    },
  ],
  frames: [
    {
      chapter: 0,
      text: 'Seven waits in the source.',
      at: ['r'],
      decks,
      blocks: [{ id: 'v', deck: 'from', col: 1, label: '7' }],
      tags: [{ id: 'p', deck: 'from', col: 1, label: 'here' }],
      ask: {
        question: 'Where does it go?',
        options: ['Target', 'Nowhere'],
        answer: 'Target',
        why: 'It is written there.',
      },
    },
    {
      chapter: 1,
      text: 'Seven is in the target.',
      at: ['w'],
      decks,
      blocks: [{ id: 'v', deck: 'to', col: 0, label: '7' }],
    },
    { chapter: 1, text: 'Done.', decks, blocks: [] },
  ],
};
const text = () => screen.getAllByRole('status')[0]!;
const button = (name: string) => screen.getByRole('button', { name });
afterEach(() => vi.useRealTimers());

const graph: Scene = {
  title: 'Two vertices',
  note: 'A fixture.',
  chapters: ['One edge'],
  frames: [
    {
      chapter: 0,
      text: 'One leads to two.',
      decks: [{ id: 'g', x: 0, y: 0, cols: 4, rows: 4, open: true }],
      blocks: [
        { id: 'a', deck: 'g', ...place(0, 1), label: '1' },
        { id: 'b', deck: 'g', ...place(1, 2), label: '2' },
      ],
      edges: [{ id: 'e', from: 'a', to: 'b', directed: true }],
    },
  ],
};

describe('scene edges', () => {
  it('places blocks in screen directions', () => {
    // Straight below keeps col − row; one to the right changes only that.
    expect(place(0, 1)).toEqual({ col: 0.5, row: 0.5 });
    expect(place(0, 2)).toEqual({ col: 1.5, row: 1.5 });
    expect(place(1, 2)).toEqual({ col: 2, row: 1 });
  });
  it('draws an edge, names it in words and rejects a loose end', () => {
    expect(sceneProblems(graph)).toEqual([]);
    expect(describeFrame(graph.frames[0]!)).toContain('Edges: 1 to 2.');
    const { container } = render(<SceneStepper scene={graph} />);
    expect(
      container.querySelector('.edge')!.getAttribute('marker-end'),
    ).toContain('url(#');
    const loose: Scene = {
      ...graph,
      frames: [
        { ...graph.frames[0]!, edges: [{ id: 'e', from: 'a', to: 'gone' }] },
      ],
    };
    expect(sceneProblems(loose).join()).toContain('edge "e" has no block');
  });
});

describe('scene data', () => {
  it('accepts a sound scene and names each fault', () => {
    expect(sceneProblems(scene)).toEqual([]);
    const [first] = scene.frames;
    const broken: Scene = {
      ...scene,
      chapters: ['Read', 'Write', 'Never'],
      frames: [
        {
          ...first!,
          text: 'no stop',
          at: ['x'],
          blocks: [
            { id: 'a', deck: 'from', col: 2, label: '1' },
            { id: 'a', deck: 'gone', col: 0, label: '1' },
          ],
          links: [{ id: 'l', from: 'a', to: 'nothing' }],
          ask: { ...first!.ask!, answer: 'Elsewhere' },
        },
      ],
    };
    const problems = sceneProblems(broken).join('\n');
    for (const fault of [
      'not a sentence',
      'no code line "x"',
      'off deck "from"',
      'on no deck "gone"',
      '"a" is used twice',
      'no end "nothing"',
      'not an option',
      'reveals the answer',
      'chapter "Never" has no frames',
    ])
      expect(problems).toContain(fault);
  });

  it('describes a frame in words and fills a deck', () => {
    expect(describeFrame(scene.frames[0]!)).toBe(
      'Source: 1 7; here at 1. Target: empty.',
    );
    expect(fill('d', [4, null, 5], { active: [2] })).toMatchObject([
      { id: 'd 0', col: 0, label: '4', state: undefined },
      { id: 'd 2', col: 2, label: '5', state: 'active' },
    ]);
  });

  it('moves a piece from one frame’s place to the next', () => {
    const [from, to] = [spots(scene.frames[0]!), spots(scene.frames[1]!)];
    const hops = new Set(['v']);
    expect(between(from, to, 0, hops).get('v')).toEqual(from.get('v'));
    const half = between(from, to, 0.5, hops).get('v')!;
    expect(half.x).toBeCloseTo((from.get('v')!.x + to.get('v')!.x) / 2);
    expect(half.z).toBeGreaterThan(0);
    expect(between(from, to, 1, hops)).toBe(to);
  });
});

describe('scene player', () => {
  it('moves text, picture, code and chapter together', async () => {
    const user = userEvent.setup();
    render(<SceneStepper scene={scene} />);
    expect(screen.getByRole('img')).toHaveAccessibleName(/Source: 1 7/);
    expect(button('Back')).toHaveAttribute('aria-disabled', 'true');
    await user.click(button('Next'));
    expect(text()).toHaveTextContent('Seven is in the target.');
    expect(screen.getByRole('img')).toHaveAccessibleName(/Target: 7/);
    expect(screen.getByText('write').closest('li')).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(button('Write')).toHaveAttribute('aria-current', 'step');
    await user.click(button('Read'));
    expect(text()).toHaveTextContent('Seven waits');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '2' } });
    expect(text()).toHaveTextContent('Done.');
    await user.click(button('Next'));
    expect(text()).toHaveTextContent('Done.');
  });

  it('keeps an answer hidden until the learner predicts', async () => {
    const user = userEvent.setup();
    render(<SceneStepper scene={scene} />);
    expect(screen.queryByText(/It is written there/)).toBeNull();
    await user.click(button('Nowhere'));
    expect(screen.getByText(/Not quite: Target\./)).toBeVisible();
    await user.click(button('Target'));
    expect(screen.getByText(/Correct\. It is written there\./)).toBeVisible();
  });

  it('plays to the end, stays quiet while playing and can replay', () => {
    vi.useFakeTimers();
    render(<SceneStepper scene={scene} />);
    fireEvent.click(button('Play'));
    expect(text()).toHaveAttribute('aria-live', 'off');
    act(() => vi.advanceTimersByTime(STEP_MS));
    expect(text()).toHaveTextContent('Seven is in the target.');
    act(() => vi.advanceTimersByTime(STEP_MS));
    expect(text()).toHaveTextContent('Done.');
    expect(text()).toHaveAttribute('aria-live', 'polite');
    fireEvent.click(button('Replay'));
    expect(text()).toHaveTextContent('Seven waits');
    fireEvent.click(button('Next'));
    expect(button('Play')).toBeVisible();
  });
});

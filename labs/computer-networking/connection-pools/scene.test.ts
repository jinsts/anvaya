import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { LATE, SAFE, scene } from './scene';

describe('the scene with a crossing', () => {
  it('has no problems', () => expect(sceneProblems(scene)).toEqual([]));

  it('lets the request leave before the FIN arrives, and arrive after it left', () => {
    const [fin, request, reset] = LATE;
    expect([fin!.leaves, fin!.arrives]).toEqual([4960, 5000]);
    expect([request!.leaves, request!.arrives]).toEqual([4980, 5020]);
    expect([reset!.name, reset!.arrives]).toEqual(['RST', 5060]);
  });

  it('shows both views of the connection', () =>
    expect(
      scene.frames.map(({ decks }) => [decks[0]!.label, decks[3]!.label]),
    ).toEqual([
      ['Client: open', 'Server: open'],
      ['Client: open', 'Server: open'],
      ['Client: open', 'Server: closed'],
      ['Client: open', 'Server: closed'],
      ['Client: closed', 'Server: closed'],
      ['Client: closed', 'Server: closed'],
      ['Client: reset', 'Server: closed'],
      ['Client: closed', 'Server: open'],
      ['Client: a new connection', 'Server: closed'],
      ['Client: a new connection', 'Server: a new connection'],
    ]));

  it('sends the request on a new connection in the last chapter', () =>
    expect(SAFE.map((p) => p.name)).toEqual([
      'FIN',
      'SYN',
      'SYN-ACK',
      'request',
      'answer',
    ]));
});

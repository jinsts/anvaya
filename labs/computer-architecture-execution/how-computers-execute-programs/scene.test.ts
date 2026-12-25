import { describe, expect, it } from 'vitest';
import { sceneProblems } from '../../../src/lib/scene';
import { BUMP, BUMP_START, runDatapath } from './datapath';
import { scene } from './scene';

describe('program execution scene', () => {
  it('is well formed', () => expect(sceneProblems(scene)).toEqual([]));

  it('shows the state the datapath model reaches after each instruction', () => {
    const steps = runDatapath(BUMP, BUMP_START);
    expect(scene.frames).toHaveLength(3 * steps.length);
    steps.forEach((step, i) => {
      const [fetch, execute, write] = scene.frames.slice(3 * i, 3 * i + 3);
      for (const [frame, state] of [
        [fetch!, step.before],
        [execute!, step.before],
        [write!, step.after],
      ] as const)
        expect(frame.stats).toEqual({
          PC: state.pc,
          R0: state.registers[0],
          'memory[1000]': state.memory[1000],
        });
      expect(execute!.ask!.answer).toBe(
        step.changed === 'memory' ? 'Data memory' : 'A register',
      );
    });
  });
});

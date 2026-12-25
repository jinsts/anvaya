import { LIFE, run } from './model';

// TypeScript 6 / Node 24. Each line comes from the tested model.
export function lifecycleExample(): string {
  return run(LIFE)
    .map(({ event: [side, action], arrived, sent, states }) => {
      const what = arrived ? `gets ${arrived.kind}` : action;
      const reply = sent ? `, sends ${sent.kind}` : '';
      return `${side}: ${what}${reply} => ${states.join(' / ')}`;
    })
    .join('\n');
}

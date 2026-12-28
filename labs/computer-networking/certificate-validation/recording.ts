/** Reads chains.txt. */
import { section } from '../socket-backlog/recording';

export interface Visit {
  sent: string[];
  /** What the client says about the certificates. */
  client: string;
  at?: number;
  /** What the server learns, if anything. */
  server: string[];
}

export function visit(text: string, name: string): Visit {
  const lines = section(text, name);
  const after = (label: RegExp) =>
    lines.flatMap((l) => (label.test(l) ? [l.replace(label, '')] : []));
  const said = after(/^client: /)[0];
  if (!said) throw new Error(`No client in ${name}`);
  const found = / at (\d+)$/.exec(said);
  return {
    sent: after(/^sent \d+: /),
    client: said.replace(/ at \d+$/, ''),
    ...(found && { at: Number(found[1]) }),
    server: after(/^server(?: reads)?: /),
  };
}

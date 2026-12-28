/** Reads calls.txt and closing.txt. */
import { section } from '../socket-backlog/recording';

/** The scripts that both files record. */
export const SCRIPTS = ['half-close', 'write after close', 'unread data'];

/** The steps of one script and what each call returned. */
export function calls(text: string, name: string) {
  const lines = section(text, name).map((line) => line.split(': '));
  return {
    steps: lines.map(([step]) => step!),
    results: lines.map(([, result]) =>
      /^\d+$/.test(result!) ? Number(result) : result!,
    ),
  };
}

/** The three uploads to a server that answers early. */
export function uploads(text: string) {
  return section(text, 'early answer').map((line) => {
    const [, bytes, server, outcome] = /^(\d+) bytes, server (\w+): (.*)$/.exec(
      line,
    )!;
    return { bytes: Number(bytes), server: server!, outcome: outcome! };
  });
}

/** What followed "name: " in a line of closing.txt. */
export function said(text: string, name: string): string {
  const line = text.split('\n').find((l) => l.startsWith(`${name}: `));
  if (!line) throw new Error(`No line for ${name}`);
  return line.slice(name.length + 2);
}

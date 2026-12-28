/** Reads http2.txt. */
import type { Frame } from './model';

/** The lines of one "# name" section. */
export function section(text: string, name: string): string[] {
  const lines = text.split('\n');
  const start = lines.indexOf(`# ${name}`);
  if (start < 0) throw new Error(`No section ${name}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .filter((line) => line !== '');
}

export interface Recorded {
  stream: number;
  type: Frame['type'];
  length: number;
  end: boolean;
}
/** The frames of the server, in the order in which they arrived. */
export const frames = (text: string): Recorded[] =>
  section(text, 'the frames of four answers').map((line) => {
    const [stream, type, length, end] = line.split(' ');
    return {
      stream: Number(stream),
      type: type as Frame['type'],
      length: Number(length),
      end: end === 'end',
    };
  });

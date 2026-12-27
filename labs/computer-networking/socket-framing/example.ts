import { FrameReader, cut, frame } from './model';

// TypeScript 6 / Node 24. Three messages, and reads that end in awkward places.
export const MESSAGES = ['tea', 'no milk', 'thanks'];
export const READS = [6, 10, 4];

export function framingExample(): string {
  const stream = Buffer.concat(
    MESSAGES.map((text) => frame(Buffer.from(text))),
  );
  const reader = new FrameReader(100);
  return cut(stream, READS)
    .map((chunk) => {
      const messages = reader.push(chunk).map((m) => Buffer.from(m).toString());
      return `read ${chunk.length}: ${JSON.stringify(messages)}, held ${reader.held.length}`;
    })
    .join('\n');
}

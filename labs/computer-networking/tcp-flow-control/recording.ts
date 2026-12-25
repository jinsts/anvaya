/** Reads window.txt, which window.sh recorded in network namespaces. */

/** The lines of one "# name" section. */
export function section(text: string, name: string): string[] {
  const lines = text.split('\n').map((line) => line.trim());
  const start = lines.indexOf(`# ${name}`);
  if (start < 0) throw new Error(`No section ${name}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .filter((line) => line !== '');
}

export const STEPS = [
  'the program does not read',
  'the program reads a little',
  'the program reads everything, and the update is lost',
  'after the next probe',
  'the program reads the rest',
] as const;

/** Bytes queued at each end, and whether the sender waits for a window. */
export function queues(text: string, step: (typeof STEPS)[number]) {
  const lines = section(text, step).join('\n');
  return {
    sender: Number(lines.match(/client Send-Q (\d+)/)![1]),
    waits: lines.includes('waits for a window'),
    receiver: Number(lines.match(/server Recv-Q (\d+)/)![1]),
    read: Number(lines.match(/the program reads (\d+) bytes/)?.[1] ?? 0),
  };
}

/** The server's ACKs while its program did not read. */
export const acks = (text: string) =>
  section(text, STEPS[0]).flatMap((line) => {
    const match = line.match(/^ack (\d+) window (\d+)$/);
    return match ? [{ ack: Number(match[1]), window: Number(match[2]) }] : [];
  });

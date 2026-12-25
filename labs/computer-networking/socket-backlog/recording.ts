/** Reads backlog.txt and bind.txt. */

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

/** What ss and the kernel's counter said while the program was stopped. */
export function stopped(text: string) {
  const lines = section(text, 'stopped').join('\n');
  const number = (pattern: RegExp) => Number(lines.match(pattern)![1]);
  return {
    queued: number(/Recv-Q (\d+)/),
    backlog: number(/Send-Q (\d+)/),
    connected: number(/clients in ESTAB: (\d+)/),
    trying: number(/clients in SYN-SENT: (\d+)/),
    dropped: number(/queue was full: (\d+)/),
  };
}

export const LEFT = [
  'TIME-WAIT',
  'open connection',
  'listening socket',
] as const;
export const OPTIONS = [
  'none',
  'new SO_REUSEADDR',
  'both SO_REUSEADDR',
  'both SO_REUSEPORT',
] as const;

/** Whether the new server could listen, from bind.txt. */
export function listens(
  text: string,
  left: (typeof LEFT)[number],
  option: (typeof OPTIONS)[number],
): boolean {
  const start = `${left}, ${option}: `;
  const line = text.split('\n').find((l) => l.startsWith(start));
  const result = line?.slice(start.length).trim();
  if (result !== 'listens' && result !== 'EADDRINUSE')
    throw new Error(`Unexpected result for ${start}${result}`);
  return result === 'listens';
}

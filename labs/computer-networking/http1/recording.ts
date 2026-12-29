/** Reads http.txt. */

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

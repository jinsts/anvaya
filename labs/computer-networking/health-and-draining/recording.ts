/** Reads deploy.txt: the lines of one "# name" section, by what they are about. */
export function section(text: string, name: string): Map<string, string> {
  const part = text.split(`# ${name}\n`)[1];
  if (part === undefined) throw new Error(`No section ${name}`);
  return new Map(
    part
      .split('\n#')[0]!
      .trim()
      .split('\n')
      .map((line) => {
        const at = line.indexOf(': ');
        return at < 0 ? [line, ''] : [line.slice(0, at), line.slice(at + 2)];
      }),
  );
}
/** The section as it was recorded. */
export const lines = (text: string, name: string) =>
  text.split(`# ${name}\n`)[1]!.split('\n#')[0]!.trim();

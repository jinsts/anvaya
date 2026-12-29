/** Reads pools.txt: the lines of one "# name" section. */
export function lines(text: string, name: string): string {
  const part = text.split(`# ${name}\n`)[1];
  if (part === undefined) throw new Error(`No section ${name}`);
  return part.split('\n#')[0]!.trim();
}

/** Reads capture.txt. */
export function lines(text: string, name: string): string {
  const part = text.split(`# ${name}\n`)[1];
  if (part === undefined) throw new Error(`No section ${name}`);
  return part.split('\n#')[0]!.trimEnd();
}
/** The lines with names in place of the addresses, to be read on a phone. */
export const named = (text: string) =>
  text
    .replaceAll(/^IP /gm, '')
    .replaceAll(/10\.0\.1\.2\.\w+/g, 'client')
    .replaceAll(/10\.0\.0\.2\.\w+/g, 'server')
    .replaceAll(/: Flags /g, ': ')
    .replaceAll(/, options \[mss \d+\]|, length \d+/g, '')
    .replaceAll(/: HTTP: (.*)$/gm, ': $1');

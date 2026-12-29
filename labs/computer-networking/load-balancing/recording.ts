/** Reads balancer.txt. */
export interface Answer {
  backend: string;
  path: string;
  from?: string;
  forwarded?: string;
}
/** The answers of one "# name" section, in their order. */
export function answers(text: string, name: string): Answer[] {
  const lines = text.split('\n');
  const start = lines.indexOf(`# ${name}`);
  if (start < 0) throw new Error(`No section ${name}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .filter((line) => line !== '')
    .map((line) => {
      const [, backend, path, seen] = line.match(/^(\w) (\S+)(?: \((.*)\))?$/)!;
      const [from, forwarded] = seen?.split(',') ?? [];
      return {
        backend: backend!,
        path: path!,
        from: from?.replace('from ', ''),
        forwarded,
      };
    });
}
/** The section as it was recorded. */
export const lines = (text: string, name: string) =>
  text.split(`# ${name}\n`)[1]!.split('\n#')[0]!.trim();

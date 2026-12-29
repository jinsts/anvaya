/** Reads caching.txt. */
export function lines(text: string, name: string): string {
  const part = text.split(`# ${name}\n`)[1];
  if (part === undefined) throw new Error(`No section ${name}`);
  return part.split('\n#')[0]!.trimEnd();
}
/** What the cache says that it did, and the version if the body names one. */
export const statuses = (section: string) =>
  [...section.matchAll(/^(.*)\n {2}shop-cache; (.*)$/gm)].map(
    ([, body, status]) => ({
      status: status!,
      version: Number(body!.match(/version (\d+)/)?.[1]),
    }),
  );

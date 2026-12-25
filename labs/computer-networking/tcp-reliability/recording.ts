/** Reads loss.txt, which loss.sh recorded in network namespaces. */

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

export type Loss = 'third' | 'last';

/** First bytes of the segments the client sent, in order. */
export const sent = (text: string, loss: Loss) =>
  section(text, `sent, ${loss}`).flatMap((line) => {
    const match = line.match(/^seq (\d+):/);
    return match ? [Number(match[1])] : [];
  });

/** Seconds between the lost segment and its repeat, to a tenth. */
export const repeatedAfter = (text: string, loss: Loss) =>
  Number(
    section(text, `sent, ${loss}`)
      .join('\n')
      .match(/repeated after (\S+) s/)![1],
  );

/** The server's ACK numbers in order, and how often each came in a row. */
export const acknowledged = (text: string, loss: Loss) =>
  section(text, `acknowledged, ${loss}`).flatMap((line) => {
    const match = line.match(/^ack (\d+) x(\d+)$/);
    return match ? [{ ack: Number(match[1]), times: Number(match[2]) }] : [];
  });

/** The last selective acknowledgement: bytes that arrived after the gap. */
export const selective = (text: string, loss: Loss) => {
  const match = section(text, `acknowledged, ${loss}`)
    .join('\n')
    .match(/sack 1 \{(\d+):(\d+)\}/);
  return match ? [Number(match[1]), Number(match[2])] : null;
};

/** The kernel's timeout in ms, to a tenth of a second, as its timer runs out. */
export const timeouts = (text: string) =>
  section(text, 'nothing arrives').flatMap((line) => {
    const match = line.match(/^timeout (\d+\.\d) s, ran out x(\d+)$/);
    return match
      ? [{ rto: Math.round(Number(match[1]) * 1000), ranOut: Number(match[2]) }]
      : [];
  });

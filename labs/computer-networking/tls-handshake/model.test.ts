import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import {
  EARLY,
  FULL,
  HANDSHAKES,
  keysFor,
  RESUMED,
  RETRY,
  visitsExample,
} from './example';
import { solve } from './model';
import { messages, onTheWay, said } from './recording';

const recorded = readFileSync(
  join(import.meta.dirname, 'handshakes.txt'),
  'utf8',
);
/** The recorded messages in the model's words, up to the client's Finished. */
function asModel(name: string): string[] {
  const all = messages(recorded, name).map(
    ({ from, what }) => `${from} ${what}`,
  );
  return all.slice(0, all.lastIndexOf('client Finished') + 1);
}
/** A message without its extensions. */
const bare = (message: string) => message.split(' ').slice(0, 2).join(' ');

it('prints the lesson output', () => {
  expect(visitsExample()).toBe(
    [
      'first visit: certificate, 1 round trips',
      'wrong group: certificate, 2 round trips',
      'with a ticket: ticket, 1 round trips',
      'with early data: ticket, 0 round trips',
      'no CertificateVerify: unexpected_message at 4',
    ].join('\n'),
  );
});

it('has the recorded messages in the recorded order', () => {
  expect(asModel('full')).toEqual(FULL.map(bare));
  // A HelloRetryRequest has the format of a ServerHello, and openssl prints
  // it as one.
  expect(asModel('retry')).toEqual(
    RETRY.map(bare).map((m) => m.replace('HelloRetryRequest', 'ServerHello')),
  );
  expect(asModel('resumed')).toEqual(RESUMED.map(bare));
  // openssl prints only handshake messages, so not the early data.
  expect(asModel('early')).toEqual(
    EARLY.map(bare).filter((m) => m !== 'client data'),
  );
});

it('encrypts everything after the ServerHello', () => {
  for (const [name, list] of [
    ['full', FULL],
    ['retry', RETRY],
    ['resumed', RESUMED],
    ['early', EARLY],
  ] as const) {
    const seen = onTheWay(recorded, name).slice(0, list.length);
    expect(seen.map(({ from, what }) => [from, what === 'encrypted'])).toEqual(
      list.map((m) => [m.split(' ')[0], keysFor(m) !== 'none']),
    );
    expect(said(recorded, `${name}, on the way`, 'name asked for')).toBe(
      'readable',
    );
    expect(said(recorded, `${name}, on the way`, 'certificate')).toBe(
      'not seen',
    );
  }
  expect(said(recorded, 'tls12, on the way', 'certificate')).toBe('readable');
});

it('needs two round trips in TLS 1.2: the client speaks three times', () => {
  const turns = messages(recorded, 'tls12')
    .map(({ from }) => from)
    .filter((from, i, all) => from !== all[i - 1]);
  expect(turns).toEqual(['client', 'server', 'client', 'server']);
});

it('needs more than one segment for a ClientHello', () => {
  const [hello] = messages(recorded, 'full');
  expect(hello).toEqual({ from: 'client', what: 'ClientHello', bytes: 1546 });
  expect(hello!.bytes).toBeGreaterThan(1460);
  // The retry asks for a smaller key share.
  expect(messages(recorded, 'retry')[2]!.bytes).toBe(359);
});

it('fails when one bit changes on the way', () => {
  expect(recorded).toContain('decryption failed or bad record mac');
});

it('delivers a repeated order twice, unless the server checks for repeats', () => {
  expect(said(recorded, 'order sent again to 4433', 'orders received')).toBe(
    '2',
  );
  expect(said(recorded, 'order sent again to 4434', 'orders received')).toBe(
    '1',
  );
});

it('refuses every handshake with a message left out', () => {
  for (const list of Object.values(HANDSHAKES)) {
    for (const i of list.keys()) {
      // Early data may be missing, and a retry is a full handshake with two
      // messages before it.
      if (list[i] === 'client data') continue;
      const shorter = list.filter((_, j) => j !== i);
      if (i === list.length - 1)
        expect(() => solve(shorter)).toThrow('The handshake is not complete');
      else expect(solve(shorter)).toMatchObject({ alert: expect.any(String) });
    }
  }
});

it('waits for a round trip if early data was offered but not sent', () => {
  expect(solve(EARLY.filter((m) => m !== 'client data'))).toEqual({
    proof: 'ticket',
    roundTrips: 1,
  });
});

it('lets the server send data before the client has finished', () => {
  const at = FULL.indexOf('client Finished');
  expect(solve([...FULL.slice(0, at), 'server data', FULL[at]!])).toEqual(
    solve(FULL),
  );
  expect(solve([...FULL.slice(0, at), 'client data', FULL[at]!])).toEqual({
    alert: 'unexpected_message',
    at,
  });
});

it('refuses early data that the client did not offer, or without its ticket', () => {
  const answer = 'server EncryptedExtensions early_data';
  expect(solve([RESUMED[0]!, RESUMED[1]!, answer])).toEqual({
    alert: 'unsupported_extension',
    at: 2,
  });
  expect(solve([EARLY[0]!, 'server ServerHello', answer])).toEqual({
    alert: 'unsupported_extension',
    at: 2,
  });
});

it('refuses input that no client sends', () => {
  for (const messages of [
    [],
    ['server Finished key_share'],
    ['client ClientHello early_data'],
    [EARLY[0]!, 'server HelloRetryRequest', EARLY[0]!],
  ])
    expect(() => solve(messages)).toThrow(RangeError);
});

it('checks the answer of the first practice card', () => {
  const both = RESUMED.toSpliced(3, 0, 'server Certificate');
  expect(solve(both)).toEqual({ alert: 'unexpected_message', at: 3 });
});

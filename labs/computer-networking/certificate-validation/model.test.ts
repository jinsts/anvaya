import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { build, matches, solve } from './model';
import {
  BANK,
  CASES,
  ISSUING,
  ROOT,
  SHOP,
  TODAY,
  chainsExample,
  check,
} from './example';
import { visit } from './recording';

const recorded = readFileSync(join(import.meta.dirname, 'chains.txt'), 'utf8');
/** OpenSSL's words for the model's errors. */
const WORDS = {
  untrusted: 'unable to get local issuer certificate',
  not_a_ca: 'invalid CA certificate',
  wrong_name: 'hostname mismatch',
  not_yet_valid: 'certificate is not yet valid',
  expired: 'certificate has expired',
};
const plain = { ...SHOP, subject: 'plain.test', key: 'plain', names: [] };
const twin = { ...ROOT, key: 'twin', signedBy: 'twin' };

describe('the recording', () => {
  it.each([
    ['complete', CASES.complete, [ROOT]],
    ['another name', CASES.name, [ROOT]],
    ['one label', { ...CASES.complete, name: 'eu.shop.test' }, [ROOT]],
    ['in august', CASES.late, [ROOT]],
    ['other root', CASES.complete, [twin]],
    ['missing', CASES.missing, [ROOT]],
    ['forged', CASES.forged, [ROOT]],
    [
      'one too many',
      { ...CASES.complete, sent: [SHOP, plain, ISSUING] },
      [ROOT],
    ],
  ])('agrees with the model: %s', (title, one, anchors) => {
    const result = solve(one.sent, one.name, one.today, anchors);
    const said = visit(recorded, title);
    expect(said.sent).toEqual(one.sent.map((c) => c.subject));
    if ('error' in result)
      expect(said).toMatchObject({
        client: WORDS[result.error],
        at: result.at,
      });
    else expect(said.client).toBe('accepts the certificate');
  });
  it('shows what the model leaves out', () => {
    // OpenSSL still looks at the subject if a certificate lists no names.
    expect(visit(recorded, 'no names').client).toBe('accepts the certificate');
    expect(solve([plain, ISSUING], 'plain.test', TODAY, [ROOT])).toEqual({
      error: 'wrong_name',
      at: 0,
    });
    expect(visit(recorded, 'revoked, no list').client).toBe(
      'accepts the certificate',
    );
    expect(visit(recorded, 'revoked, with the list')).toMatchObject({
      client: 'certificate revoked',
      at: 0,
    });
    expect(visit(recorded, 'no client certificate').server).toEqual([
      'peer did not return a certificate',
    ]);
    expect(visit(recorded, 'client certificate').server).toEqual([
      'the client is billing-job',
    ]);
  });
});

describe('the lesson', () => {
  it('prints the verified output', () => {
    expect(chainsExample()).toBe(
      [
        'complete: shop.test <- Issuing CA <- Root CA',
        'missing: untrusted at 0',
        'forged: not_a_ca at 1',
        'name: wrong_name at 0',
        'late: expired at 0',
      ].join('\n'),
    );
  });
  it('finds where a path ends', () => {
    expect(build(CASES.missing.sent, [ROOT]).path).toEqual([SHOP]);
    expect(build([BANK, SHOP], [ROOT]).path).toEqual([BANK, SHOP]);
    expect(check(CASES.complete)).not.toHaveProperty('error');
  });
  it('gives a star one label', () => {
    const wild = '*.shop.test';
    expect(matches(wild, 'eu.shop.test')).toBe(true);
    expect(matches(wild, 'shop.test')).toBe(false);
    expect(matches(wild, 'eu.pay.shop.test')).toBe(false);
  });
  it('checks the second practice card', () => {
    // A renewed certificate from an authority that the clients do not have yet.
    const next = {
      ...ROOT,
      subject: 'Next CA',
      issuer: 'Next CA',
      key: 'next',
      signedBy: 'next',
    };
    const renewed = { ...SHOP, issuer: 'Next CA', signedBy: 'next' };
    const crossed = { ...next, issuer: 'Root CA', signedBy: 'root' };
    const now = (sent: (typeof SHOP)[], anchors: (typeof SHOP)[]) =>
      solve(sent, 'shop.test', TODAY, anchors);
    expect(now([renewed], [ROOT])).toEqual({ error: 'untrusted', at: 0 });
    expect(now([renewed, next], [ROOT])).toEqual({ error: 'untrusted', at: 1 });
    expect(now([renewed, crossed], [ROOT])).toEqual({
      path: ['shop.test', 'Next CA', 'Root CA'],
    });
    expect(now([renewed, crossed], [next])).toEqual({
      path: ['shop.test', 'Next CA'],
    });
  });
});

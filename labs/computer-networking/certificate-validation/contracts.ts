import { expect, it } from 'vitest';
import type { Certificate, Result } from './model';

type Solve = (
  sent: Certificate[],
  name: string,
  today: string,
  anchors: Certificate[],
) => Result;

/** The expected results were checked with real certificates and OpenSSL. */
export function contracts(solve: Solve) {
  const day = '2026-06-01';
  const cert = (
    subject: string,
    issuer: string,
    more: Partial<Certificate> = {},
  ): Certificate => ({
    subject,
    issuer,
    key: subject,
    signedBy: issuer,
    from: '2026-01-01',
    to: '2026-12-31',
    ...more,
  });
  const ca = (
    subject: string,
    issuer: string,
    more: Partial<Certificate> = {},
  ) => cert(subject, issuer, { ca: true, ...more });
  const root = ca('R', 'R');
  const site = (names: string[], issuer: string, more = {}) =>
    cert('site', issuer, { names, ...more });
  const gives = (
    sent: Certificate[],
    name: string,
    anchors: Certificate[],
    result: Result,
    today = day,
  ) => expect(solve(sent, name, today, anchors)).toEqual(result);

  it('unseen case 1', () => {
    const sent = [
      site(['mail.a.test', '*.a.test'], 'B'),
      ca('A', 'R'),
      ca('X', 'Y'),
      ca('B', 'A'),
    ];
    gives(sent, 'WWW.a.test', [ca('Q', 'Q'), root], {
      path: ['site', 'B', 'A', 'R'],
    });
  });
  it('unseen case 2', () => {
    const sent = [site(['a.test'], 'B'), ca('B', 'A')];
    gives(sent, 'a.test', [root], { error: 'untrusted', at: 1 });
  });
  it('unseen case 3', () => {
    const twin = ca('A', 'R', { key: 'other' });
    gives([site(['a.test'], 'A'), twin], 'a.test', [root], {
      error: 'untrusted',
      at: 0,
    });
  });
  it('unseen case 4', () => {
    const user = cert('user', 'A', { names: ['user.test'] });
    gives([site(['b.test'], 'user'), user, ca('A', 'R')], 'a.test', [root], {
      error: 'not_a_ca',
      at: 1,
    });
  });
  it('unseen case 5', () => {
    const sent = [site(['*.a.test'], 'R')];
    for (const name of ['a.test', 'x.y.a.test', 'xa.test'])
      gives(sent, name, [root], { error: 'wrong_name', at: 0 });
  });
  it('unseen case 6', () => {
    const sent = [
      site(['a.test'], 'A', { to: '2026-05-31' }),
      ca('A', 'R', { from: '2026-06-02' }),
    ];
    gives(sent, 'a.test', [root], { error: 'not_yet_valid', at: 1 });
    gives(sent, 'a.test', [root], { error: 'expired', at: 0 }, '2026-06-02');
    gives([site(['a.test'], 'R', { to: day })], 'a.test', [root], {
      path: ['site', 'R'],
    });
  });
  it('unseen case 7', () => {
    // Two issues of the same authority's certificate, one of them too old.
    const older = ca('R', 'R', { to: '2026-03-01' });
    const server = site(['a.test'], 'R');
    gives([server, older], 'a.test', [root], { path: ['site', 'R'] });
    gives([server, root], 'a.test', [older], { error: 'expired', at: 1 });
  });
  it('unseen case 8', () => {
    gives([site(['a.test'], 'R'), root], 'a.test', [], {
      error: 'untrusted',
      at: 1,
    });
    const sent = [site(['a.test'], 'A'), ca('A', 'B'), ca('B', 'A')];
    gives(sent, 'a.test', [root], { error: 'untrusted', at: 2 });
    expect(() => solve([], 'a.test', day, [root])).toThrow(RangeError);
  });
}

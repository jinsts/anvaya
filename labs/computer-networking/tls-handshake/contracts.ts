import { expect, it } from 'vitest';
import type { Result } from './model';

/** The expected results were checked by a second program in Python. */
export function contracts(solve: (messages: string[]) => Result) {
  const gives = (messages: string[], result: Result) => () =>
    expect(solve(messages)).toEqual(result);
  const proven = [
    'server EncryptedExtensions',
    'server Certificate',
    'server CertificateVerify',
    'server Finished',
  ];

  it(
    'unseen case 1',
    gives(
      [
        'client ClientHello',
        'server ServerHello',
        'server EncryptedExtensions',
        'server CertificateRequest',
        'server Certificate',
        'server CertificateVerify',
        'server Finished',
        'server data',
        'client Certificate',
        'client CertificateVerify',
        'client Finished',
        'client data',
      ],
      { proof: 'certificate', roundTrips: 1 },
    ),
  );
  it(
    'unseen case 2',
    gives(
      [
        'client ClientHello pre_shared_key early_data',
        'client data',
        'server ServerHello',
        ...proven,
        'client Finished',
        'client data',
      ],
      { proof: 'certificate', roundTrips: 1 },
    ),
  );
  it(
    'unseen case 3',
    gives(
      [
        'client ClientHello pre_shared_key early_data',
        'client data',
        'server HelloRetryRequest',
        'client ClientHello pre_shared_key',
        'server ServerHello pre_shared_key',
        'server EncryptedExtensions',
        'server Finished',
        'client Finished',
      ],
      { proof: 'ticket', roundTrips: 2 },
    ),
  );
  it(
    'unseen case 4',
    gives(
      [
        'client ClientHello pre_shared_key',
        'server ServerHello pre_shared_key',
        'server EncryptedExtensions',
        'client Finished',
      ],
      { alert: 'unexpected_message', at: 3 },
    ),
  );
  it(
    'unseen case 5',
    gives(
      [
        'client ClientHello',
        'server ServerHello pre_shared_key',
        'server EncryptedExtensions',
        'server Finished',
        'client Finished',
      ],
      { alert: 'unsupported_extension', at: 1 },
    ),
  );
  it(
    'unseen case 6',
    gives(
      [
        'client ClientHello',
        'server HelloRetryRequest',
        'client ClientHello',
        'server HelloRetryRequest',
      ],
      { alert: 'unexpected_message', at: 3 },
    ),
  );
  it(
    'unseen case 7',
    gives(
      [
        'client ClientHello pre_shared_key early_data',
        'client data',
        'server ServerHello pre_shared_key',
        'server EncryptedExtensions early_data',
        'client data',
        'server Finished',
        'client Finished',
      ],
      { alert: 'unexpected_message', at: 6 },
    ),
  );
  it('unseen case 8', () => {
    expect(() => solve(['client ClientHello', 'server ServerHello'])).toThrow(
      RangeError,
    );
    expect(() => solve(['client Hello'])).toThrow(RangeError);
    expect(() => solve(['client ClientHello early_data'])).toThrow(RangeError);
  });
}

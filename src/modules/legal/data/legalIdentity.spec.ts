import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { resolveLegalIdentity } from './legalIdentity';

const live = {
  LEGAL_PUBLICATION_MODE: 'live',
  LEGAL_ENTITY_TYPE: 'INDIVIDUAL',
  LEGAL_PROVIDER_NAME: 'Example provider',
  LEGAL_PROVIDER_DOCUMENT: '123.456.789-09',
  LEGAL_PROVIDER_ADDRESS: 'Synthetic business address',
  LEGAL_SUPPORT_EMAIL: 'support@example.invalid',
  LEGAL_PRIVACY_EMAIL: 'privacy@example.invalid',
};

describe('legal identity', () => {
  it('keeps draft environments free of fictitious provider details', () => {
    const identity = resolveLegalIdentity({ ...live, LEGAL_PUBLICATION_MODE: 'preview' });

    assert.equal(identity.isPreview, true);
    assert.equal(identity.document, '');
    assert.equal(identity.providerName, '');
    assert.equal(identity.supportEmail, '');
  });

  it('requires explicit provider details for production builds', () => {
    assert.throws(() => resolveLegalIdentity({ NODE_ENV: 'production' }), /LEGAL_ENTITY_TYPE/);
    assert.throws(() => resolveLegalIdentity({ ...live, LEGAL_PROVIDER_ADDRESS: '' }), /LEGAL_PROVIDER_ADDRESS/);
    assert.throws(() => resolveLegalIdentity({ ...live, LEGAL_PRIVACY_EMAIL: 'invalid' }), /LEGAL_PRIVACY_EMAIL/);
  });

  it('supports individual and company identity without accepting the old zero document placeholder', () => {
    assert.equal(resolveLegalIdentity(live).document, 'CPF 12345678909');
    assert.equal(
      resolveLegalIdentity({ ...live, LEGAL_ENTITY_TYPE: 'COMPANY', LEGAL_PROVIDER_DOCUMENT: '12.345.678/0001-99' })
        .document,
      'CNPJ 12345678000199',
    );
    assert.throws(() => resolveLegalIdentity({ ...live, LEGAL_PROVIDER_DOCUMENT: '00000000000' }), /DOCUMENT/);
    assert.throws(() => resolveLegalIdentity({ ...live, LEGAL_ENTITY_TYPE: 'COMPANY' }), /DOCUMENT/);
  });
});

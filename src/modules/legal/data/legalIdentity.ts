type LegalEntityType = 'INDIVIDUAL' | 'COMPANY';

export interface LegalIdentity {
  serviceName: string;
  isPreview: boolean;
  entityType: LegalEntityType | null;
  providerName: string;
  document: string;
  address: string;
  supportEmail: string;
  privacyEmail: string;
}

type LegalEnvironment = Record<string, string | undefined>;

function required(env: LegalEnvironment, key: string): string {
  const value = env[key]?.trim();

  if (!value) {
    throw new Error(`${key} is required for live legal publication.`);
  }

  return value;
}

function readEmail(env: LegalEnvironment, key: string): string {
  const value = required(env, key);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new Error(`${key} must contain an email address.`);
  }

  return value;
}

export function resolveLegalIdentity(env: LegalEnvironment): LegalIdentity {
  const mode = env.LEGAL_PUBLICATION_MODE ?? (env.NODE_ENV === 'production' ? 'live' : 'preview');

  if (mode === 'preview') {
    return {
      serviceName: 'Bom Trato',
      isPreview: true,
      entityType: null,
      providerName: '',
      document: '',
      address: '',
      supportEmail: '',
      privacyEmail: '',
    };
  }

  if (mode !== 'live') {
    throw new Error('LEGAL_PUBLICATION_MODE must be preview or live.');
  }

  const entityType = required(env, 'LEGAL_ENTITY_TYPE');

  if (entityType !== 'INDIVIDUAL' && entityType !== 'COMPANY') {
    throw new Error('LEGAL_ENTITY_TYPE must be INDIVIDUAL or COMPANY.');
  }

  const document = required(env, 'LEGAL_PROVIDER_DOCUMENT')
    .replace(/[.\/-]/g, '')
    .toUpperCase();
  const validDocument = entityType === 'INDIVIDUAL' ? /^\d{11}$/.test(document) : /^[A-Z0-9]{12}\d{2}$/.test(document);

  if (!validDocument || /^(.)\1+$/.test(document) || /^0{12}\d{2}$/.test(document)) {
    throw new Error('LEGAL_PROVIDER_DOCUMENT does not match the selected document format.');
  }

  return {
    serviceName: 'Bom Trato',
    isPreview: false,
    entityType,
    providerName: required(env, 'LEGAL_PROVIDER_NAME'),
    document: `${entityType === 'INDIVIDUAL' ? 'CPF' : 'CNPJ'} ${document}`,
    address: required(env, 'LEGAL_PROVIDER_ADDRESS'),
    supportEmail: readEmail(env, 'LEGAL_SUPPORT_EMAIL'),
    privacyEmail: readEmail(env, 'LEGAL_PRIVACY_EMAIL'),
  };
}

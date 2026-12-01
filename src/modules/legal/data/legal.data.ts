import { resolveLegalIdentity } from './legalIdentity';

// Public legal identity, resolved from server environment variables.
export const legalIdentity = resolveLegalIdentity(process.env);

export const legalDocuments = {
  terms: {
    version: '1.0',
    effectiveDate: '10 de outubro de 2026',
  },
  privacy: {
    version: '1.0',
    effectiveDate: '10 de outubro de 2026',
  },
};

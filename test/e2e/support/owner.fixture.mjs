import { randomUUID } from 'node:crypto';

import { apiOrigin, appOrigin, expect, inspectAccount } from './fullStack.fixture.mjs';

export const password = 'Fixture!Password123';

export async function mutate(client, path, data) {
  const csrf = await client.get(apiOrigin + '/api/auth/csrf', { headers: { Origin: appOrigin } });
  expect(csrf.status()).toBe(200);
  const { data: csrfData } = await csrf.json();

  return client.post(apiOrigin + '/api/auth/' + path, {
    data,
    headers: { Origin: appOrigin, 'X-CSRF-Token': csrfData.csrfToken },
  });
}

export async function register(client) {
  const email = 'e2e-' + randomUUID() + '@example.com';
  const response = await mutate(client, 'register', {
    email,
    password,
    name: 'E2E Boundary Owner',
    termsVersion: '1.0',
    privacyNoticeVersion: '1.0',
  });
  expect(response.status()).toBe(201);

  return email;
}

export function actionToken(operation, email) {
  const { link } = inspectAccount(operation, email);
  const token = new URLSearchParams(new URL(link).hash.slice(1)).get('token');
  expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);

  return token;
}

export async function createOwner(client, email, businessName = 'E2E Boundary Business') {
  const verified = await mutate(client, 'verify-email', { token: actionToken('verification-link', email) });
  expect(verified.status()).toBe(200);
  const { data: session } = await verified.json();
  const headers = { Authorization: 'Bearer ' + session.accessToken };
  const bootstrap = await client.post(apiOrigin + '/api/onboarding/bootstrap', { headers });
  expect(bootstrap.status()).toBe(200);
  const { data: initial } = await bootstrap.json();
  const organizationId = initial.organizationId;
  expect(organizationId).toMatch(/^[0-9a-f-]{36}$/);

  const completed = await client.post(apiOrigin + '/api/onboarding/business', {
    headers,
    data: { organizationId, name: businessName },
  });
  expect(completed.status()).toBe(200);
  const { data } = await completed.json();
  expect(data).toMatchObject({ step: 'APP', accessSource: 'TRIAL', organizationId });

  return { headers, organizationId };
}

import { randomUUID } from 'node:crypto';

import { apiOrigin, appOrigin, expect, expireAccount, inspectAccount, test } from '../support/fullStack.fixture.mjs';

const password = 'Fixture!Password123';

async function mutate(client, path, data) {
  const csrf = await client.get(apiOrigin + '/api/auth/csrf', { headers: { Origin: appOrigin } });
  expect(csrf.status()).toBe(200);
  const { data: csrfData } = await csrf.json();

  return client.post(apiOrigin + '/api/auth/' + path, {
    data,
    headers: { Origin: appOrigin, 'X-CSRF-Token': csrfData.csrfToken },
  });
}

async function register(client) {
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

function actionToken(operation, email) {
  const { link } = inspectAccount(operation, email);
  const token = new URLSearchParams(new URL(link).hash.slice(1)).get('token');
  expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);

  return token;
}

async function createOwner(client, email) {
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
    data: { organizationId, name: 'E2E Boundary Business' },
  });
  expect(completed.status()).toBe(200);
  const { data } = await completed.json();
  expect(data).toMatchObject({ step: 'APP', accessSource: 'TRIAL', organizationId });

  return { headers, organizationId };
}

test('rejects expired email verification and password recovery tokens', async ({ playwright }) => {
  const client = await playwright.request.newContext();

  try {
    const unverifiedEmail = await register(client);
    const verificationToken = actionToken('verification-link', unverifiedEmail);
    expect(expireAccount('verification', unverifiedEmail)).toEqual({ expired: true });
    expect((await mutate(client, 'verify-email', { token: verificationToken })).status()).toBe(401);

    const email = await register(client);
    await createOwner(client, email);

    expect((await mutate(client, 'forgot-password', { email })).status()).toBe(202);
    const resetToken = actionToken('reset-link', email);
    expect(expireAccount('reset', email)).toEqual({ expired: true });
    expect(
      (await mutate(client, 'reset-password', { token: resetToken, password: 'Fixture!UpdatedPassword456' })).status(),
    ).toBe(401);
    expect((await mutate(client, 'login', { email, password })).status()).toBe(200);
  } finally {
    await client.dispose();
  }
});

test('isolates organization customers and blocks expired trial operations', async ({ playwright }) => {
  const first = await playwright.request.newContext();
  const second = await playwright.request.newContext();

  try {
    const firstEmail = await register(first);
    const owner = await createOwner(first, firstEmail);
    const secondEmail = await register(second);
    const outsider = await createOwner(second, secondEmail);
    expect(outsider.organizationId).not.toBe(owner.organizationId);

    const ownerPath = apiOrigin + '/api/organizations/' + owner.organizationId + '/customers';
    const outsiderPath = apiOrigin + '/api/organizations/' + outsider.organizationId + '/customers';
    const customer = { name: 'E2E Private Customer', phone: '34999999999' };

    const created = await first.post(ownerPath, { headers: owner.headers, data: customer });
    expect(created.status()).toBe(201);
    const { data: saved } = await created.json();
    expect(saved.id).toMatch(/^[0-9a-f-]{36}$/);

    const customerPath = ownerPath + '/' + saved.id;
    expect((await first.get(customerPath, { headers: owner.headers })).status()).toBe(200);
    expect((await second.get(ownerPath, { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(customerPath, { headers: outsider.headers })).status()).toBe(403);
    expect(
      (
        await second.patch(customerPath, { headers: outsider.headers, data: { ...customer, name: 'Unauthorized' } })
      ).status(),
    ).toBe(403);
    expect((await second.get(outsiderPath + '/' + saved.id, { headers: outsider.headers })).status()).toBe(404);

    const unchanged = await first.get(customerPath, { headers: owner.headers });
    expect(unchanged.status()).toBe(200);
    expect((await unchanged.json()).data.name).toBe(customer.name);

    const ownerRoot = apiOrigin + '/api/organizations/' + owner.organizationId;
    const outsiderRoot = apiOrigin + '/api/organizations/' + outsider.organizationId;
    const createdProduct = await first.post(ownerRoot + '/products', {
      headers: owner.headers,
      data: { name: 'Private material', unit: 'UNIT', amountInCents: 1000, costAmountInCents: 500 },
    });
    expect(createdProduct.status()).toBe(201);
    const { data: product } = await createdProduct.json();
    const inventoryPath = ownerRoot + '/products/' + product.id + '/inventory';
    const foreignInventoryPath = outsiderRoot + '/products/' + product.id + '/inventory';

    expect(
      (
        await first.put(inventoryPath, {
          headers: owner.headers,
          data: { enabled: true, minimumInThousandths: 0 },
        })
      ).status(),
    ).toBe(200);
    const input = { requestId: randomUUID(), deltaInThousandths: 1000, reason: 'Private stock' };
    const stock = await first.post(inventoryPath + '/movements', { headers: owner.headers, data: input });
    expect(stock.status()).toBe(200);
    const { data: movement } = await stock.json();

    const forbiddenOverview = await second.get(ownerRoot + '/inventory/overview', { headers: outsider.headers });
    expect(forbiddenOverview.status()).toBe(403);
    expect(forbiddenOverview.headers()['cache-control']).toContain('no-store');
    expect(forbiddenOverview.headers()['x-content-type-options']).toBe('nosniff');
    expect(forbiddenOverview.headers()['referrer-policy']).toBe('no-referrer');
    expect((await second.get(inventoryPath, { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(foreignInventoryPath, { headers: outsider.headers })).status()).toBe(404);
    expect((await second.post(inventoryPath + '/movements', { headers: outsider.headers, data: input })).status()).toBe(
      403,
    );
    expect(
      (
        await second.post(inventoryPath + '/movements/' + movement.id + '/reverse', {
          headers: outsider.headers,
          data: { requestId: randomUUID(), reason: 'Unauthorized reversal' },
        })
      ).status(),
    ).toBe(403);

    const isolated = await second.get(outsiderRoot + '/inventory/overview', { headers: outsider.headers });
    expect(isolated.status()).toBe(200);
    expect((await isolated.json()).data).toMatchObject({
      items: [],
      summary: { tracked: 0, currentCostInCents: '0' },
    });

    expect(expireAccount('trial', firstEmail)).toEqual({ expired: true });
    const state = await first.get(apiOrigin + '/api/onboarding?organizationId=' + owner.organizationId, {
      headers: owner.headers,
    });
    expect(state.status()).toBe(200);
    const { data: expired } = await state.json();
    expect(expired).toMatchObject({
      organizationId: owner.organizationId,
      accessSource: 'NONE',
      trialEligible: false,
      trial: { active: false, remainingDays: 0 },
    });
    expect(expired.step).not.toBe('APP');
    expect((await first.get(customerPath, { headers: owner.headers })).status()).toBe(403);
    expect((await first.get(ownerRoot + '/inventory/overview', { headers: owner.headers })).status()).toBe(403);
    expect((await first.get(inventoryPath, { headers: owner.headers })).status()).toBe(403);
    expect(
      (
        await first.post(inventoryPath + '/movements', {
          headers: owner.headers,
          data: { ...input, requestId: randomUUID() },
        })
      ).status(),
    ).toBe(403);
    expect((await first.post(ownerPath, { headers: owner.headers, data: customer })).status()).toBe(403);
    expect(inspectAccount('account-state', firstEmail)).toMatchObject({
      organizationId: owner.organizationId,
      activeTrial: false,
      trialCount: 1,
      subscriptionCount: 0,
    });
    expect((await second.get(outsiderPath, { headers: outsider.headers })).status()).toBe(200);
  } finally {
    await first.dispose();
    await second.dispose();
  }
});

test('persists the customer lifecycle, search, pagination and tenant boundaries', async ({ playwright }) => {
  const first = await playwright.request.newContext();
  const second = await playwright.request.newContext();

  try {
    const owner = await createOwner(first, await register(first));
    const outsider = await createOwner(second, await register(second));
    const path = apiOrigin + '/api/organizations/' + owner.organizationId + '/customers';
    const otherPath = apiOrigin + '/api/organizations/' + outsider.organizationId + '/customers';
    const headers = owner.headers;
    const input = { name: 'E2E Alpha Customer', phone: '34999999999', email: 'alpha@example.invalid' };

    const created = await first.post(path, { headers, data: input });
    expect(created.status()).toBe(201);
    const { data: saved } = await created.json();
    expect(saved).toMatchObject({ organizationId: owner.organizationId, name: input.name, archivedAt: null });
    const item = path + '/' + saved.id;

    expect((await first.post(path, { headers, data: { ...input, name: 'Duplicate' } })).status()).toBe(409);
    expect((await first.post(path, { headers, data: { ...input, name: 'X' } })).status()).toBe(400);

    const other = await first.post(path, {
      headers,
      data: { name: 'E2E Beta Customer', phone: '34999999998' },
    });
    expect(other.status()).toBe(201);
    const { data: beta } = await other.json();

    const edited = await first.patch(item, {
      headers,
      data: { ...input, name: 'E2E Alpha Updated', notes: 'Persisted note' },
    });
    expect(edited.status()).toBe(200);
    const detail = await first.get(item, { headers });
    expect(detail.status()).toBe(200);
    expect((await detail.json()).data).toMatchObject({ name: 'E2E Alpha Updated', notes: 'Persisted note' });

    const search = await first.get(path, { headers, params: { search: 'Alpha Updated' } });
    expect(search.status()).toBe(200);
    expect((await search.json()).data.items.map((customer) => customer.id)).toEqual([saved.id]);

    const ids = [];
    for (const page of [1, 2]) {
      const response = await first.get(path, { headers, params: { page, limit: 1 } });
      expect(response.status()).toBe(200);
      const { data } = await response.json();
      expect(data).toMatchObject({ page, hasMore: page === 1 });
      expect(data.items).toHaveLength(1);
      ids.push(data.items[0].id);
    }
    expect(ids.sort()).toEqual([saved.id, beta.id].sort());
    expect((await first.get(path, { headers, params: { limit: 101 } })).status()).toBe(400);

    expect((await second.post(item + '/archive', { headers: outsider.headers })).status()).toBe(403);
    expect((await second.post(item + '/restore', { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(item + '/overview', { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(otherPath + '/' + saved.id, { headers: outsider.headers })).status()).toBe(404);

    const archived = await first.post(item + '/archive', { headers });
    expect(archived.status()).toBe(200);
    expect((await archived.json()).data.archivedAt).not.toBeNull();
    expect((await first.patch(item, { headers, data: input })).status()).toBe(409);

    for (const [status, expected] of [
      ['ACTIVE', [beta.id]],
      ['ARCHIVED', [saved.id]],
      ['ALL', [saved.id, beta.id]],
    ]) {
      const response = await first.get(path, { headers, params: { status } });
      expect(response.status()).toBe(200);
      expect((await response.json()).data.items.map((customer) => customer.id).sort()).toEqual(expected.sort());
    }

    const restored = await first.post(item + '/restore', { headers });
    expect(restored.status()).toBe(200);
    expect((await restored.json()).data.archivedAt).toBeNull();

    const overview = await first.get(item + '/overview', { headers });
    expect(overview.status()).toBe(200);
    expect((await overview.json()).data).toMatchObject({
      customer: { id: saved.id, archivedAt: null },
      summary: { quoteCount: 0, workOrderCount: 0, pendingAmountInCents: 0, receivedAmountInCents: 0 },
    });
  } finally {
    await first.dispose();
    await second.dispose();
  }
});

test('persists catalog services with exact prices, units and organization boundaries', async ({ playwright }) => {
  const first = await playwright.request.newContext();
  const second = await playwright.request.newContext();

  try {
    const owner = await createOwner(first, await register(first));
    const outsider = await createOwner(second, await register(second));
    const path = apiOrigin + '/api/organizations/' + owner.organizationId + '/services';
    const otherPath = apiOrigin + '/api/organizations/' + outsider.organizationId + '/services';
    const headers = owner.headers;
    const input = {
      name: 'E2E Installation',
      unit: 'SERVICE',
      amountInCents: 12345,
      estimatedDurationMinutes: 90,
      description: 'Installation fixture',
    };

    const created = await first.post(path, { headers, data: input });
    expect(created.status()).toBe(201);
    const { data: saved } = await created.json();
    expect(saved).toMatchObject({ ...input, organizationId: owner.organizationId, currency: 'brl', archivedAt: null });
    const item = path + '/' + saved.id;

    for (const invalid of [
      { amountInCents: -1 },
      { amountInCents: 1.5 },
      { amountInCents: 2147483648 },
      { estimatedDurationMinutes: 0 },
      { unit: 'INVALID' },
      { name: 'X' },
    ]) {
      expect((await first.post(path, { headers, data: { ...input, ...invalid } })).status()).toBe(400);
    }

    const ids = [saved.id];
    for (const unit of ['HOUR', 'DAY', 'UNIT', 'SQUARE_METER']) {
      const response = await first.post(path, {
        headers,
        data: { name: 'E2E ' + unit, unit, amountInCents: 0 },
      });
      expect(response.status()).toBe(201);
      const { data } = await response.json();
      expect(data).toMatchObject({ unit, amountInCents: 0, currency: 'brl' });
      ids.push(data.id);
    }

    const update = { name: 'E2E Installation Updated', amountInCents: 23456, estimatedDurationMinutes: null };
    expect((await first.patch(item, { headers, data: update })).status()).toBe(200);
    const detail = await first.get(item, { headers });
    expect(detail.status()).toBe(200);
    expect((await detail.json()).data).toMatchObject(update);

    const search = await first.get(path, { headers, params: { search: 'Installation Updated' } });
    expect(search.status()).toBe(200);
    expect((await search.json()).data.items.map((service) => service.id)).toEqual([saved.id]);

    const listed = [];
    for (const page of [1, 2, 3]) {
      const response = await first.get(path, { headers, params: { page, limit: 2 } });
      expect(response.status()).toBe(200);
      const { data } = await response.json();
      expect(data).toMatchObject({ page, hasMore: page < 3 });
      expect(data.items).toHaveLength(page < 3 ? 2 : 1);
      listed.push(...data.items.map((service) => service.id));
    }
    expect(listed.sort()).toEqual(ids.sort());

    expect((await second.get(path, { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(item, { headers: outsider.headers })).status()).toBe(403);
    expect((await second.patch(item, { headers: outsider.headers, data: update })).status()).toBe(403);
    expect((await second.post(item + '/archive', { headers: outsider.headers })).status()).toBe(403);
    expect((await second.post(item + '/restore', { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(otherPath + '/' + saved.id, { headers: outsider.headers })).status()).toBe(404);

    const archived = await first.post(item + '/archive', { headers });
    expect(archived.status()).toBe(200);
    expect((await archived.json()).data.archivedAt).not.toBeNull();
    expect((await first.patch(item, { headers, data: update })).status()).toBe(409);

    for (const [status, expected] of [
      ['ACTIVE', ids.filter((id) => id !== saved.id)],
      ['ARCHIVED', [saved.id]],
      ['ALL', ids],
    ]) {
      const response = await first.get(path, { headers, params: { status } });
      expect(response.status()).toBe(200);
      expect((await response.json()).data.items.map((service) => service.id).sort()).toEqual(expected.sort());
    }

    const restored = await first.post(item + '/restore', { headers });
    expect(restored.status()).toBe(200);
    expect((await restored.json()).data).toMatchObject({ ...update, archivedAt: null });
  } finally {
    await first.dispose();
    await second.dispose();
  }
});

test('persists quote calculations, optimistic versions and approval history', async ({ playwright }) => {
  const first = await playwright.request.newContext();
  const second = await playwright.request.newContext();

  try {
    const owner = await createOwner(first, await register(first));
    const outsider = await createOwner(second, await register(second));
    const root = apiOrigin + '/api/organizations/' + owner.organizationId;
    const otherRoot = apiOrigin + '/api/organizations/' + outsider.organizationId;
    const headers = owner.headers;
    const customer = await first.post(root + '/customers', {
      headers,
      data: { name: 'E2E Quote Customer', phone: '34999999999' },
    });
    expect(customer.status()).toBe(201);
    const { data: buyer } = await customer.json();
    const created = await first.post(root + '/quotes', {
      headers,
      data: { customerId: buyer.id, title: 'E2E Quote' },
    });
    expect(created.status()).toBe(201);
    let { data: quote } = await created.json();
    const item = root + '/quotes/' + quote.id;
    expect(quote).toMatchObject({ status: 'DRAFT', version: 1, totalInCents: 0 });

    expect((await first.post(item + '/send', { headers, data: { version: quote.version } })).status()).toBe(409);

    const custom = { name: 'Fractional labor', unit: 'HOUR', unitAmountInCents: 12501 };
    const added = await first.post(item + '/items', {
      headers,
      data: { version: quote.version, quantity: '1.500', custom },
    });
    expect(added.status()).toBe(200);
    quote = (await added.json()).data;
    expect(quote).toMatchObject({ subtotalInCents: 18752, totalInCents: 18752, version: 2 });
    expect(quote.items[0]).toMatchObject({ quantityInThousandths: 1500, totalInCents: 18752 });

    for (const quantity of ['0', '1.0001']) {
      expect(
        (await first.post(item + '/items', { headers, data: { version: quote.version, quantity, custom } })).status(),
      ).toBe(400);
    }
    expect((await first.patch(item, { headers, data: { version: 1, title: 'Stale update' } })).status()).toBe(409);
    expect(
      (await first.patch(item, { headers, data: { version: quote.version, discountInCents: 18753 } })).status(),
    ).toBe(400);

    const discounted = await first.patch(item, {
      headers,
      data: { version: quote.version, discountInCents: 752 },
    });
    expect(discounted.status()).toBe(200);
    quote = (await discounted.json()).data;
    expect(quote).toMatchObject({ subtotalInCents: 18752, discountInCents: 752, totalInCents: 18000, version: 3 });

    expect((await second.get(item, { headers: outsider.headers })).status()).toBe(403);
    expect((await second.get(otherRoot + '/quotes/' + quote.id, { headers: outsider.headers })).status()).toBe(404);
    expect(
      (await second.post(item + '/approve', { headers: outsider.headers, data: { version: quote.version } })).status(),
    ).toBe(403);

    for (const [action, status] of [
      ['send', 'SENT'],
      ['approve', 'APPROVED'],
    ]) {
      const response = await first.post(item + '/' + action, { headers, data: { version: quote.version } });
      expect(response.status()).toBe(200);
      quote = (await response.json()).data;
      expect(quote).toMatchObject({ status, totalInCents: 18000 });
    }

    expect(
      (await first.patch(item, { headers, data: { version: quote.version, title: 'Forbidden update' } })).status(),
    ).toBe(409);
    const persisted = await first.get(item, { headers });
    expect(persisted.status()).toBe(200);
    expect((await persisted.json()).data).toMatchObject({
      status: 'APPROVED',
      title: 'E2E Quote',
      totalInCents: 18000,
    });

    const history = await first.get(item + '/status-history', { headers });
    expect(history.status()).toBe(200);
    expect((await history.json()).data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ toStatus: 'DRAFT' }),
        expect.objectContaining({ fromStatus: 'DRAFT', toStatus: 'SENT' }),
        expect.objectContaining({ fromStatus: 'SENT', toStatus: 'APPROVED' }),
      ]),
    );
  } finally {
    await first.dispose();
    await second.dispose();
  }
});

test('preserves catalog snapshots and validates item replacements and removals', async ({ playwright }) => {
  const first = await playwright.request.newContext();
  const second = await playwright.request.newContext();

  try {
    const owner = await createOwner(first, await register(first));
    const outsider = await createOwner(second, await register(second));
    const root = apiOrigin + '/api/organizations/' + owner.organizationId;
    const otherRoot = apiOrigin + '/api/organizations/' + outsider.organizationId;
    const headers = owner.headers;
    const customer = await first.post(root + '/customers', {
      headers,
      data: { name: 'E2E Catalog Buyer', phone: '34999999999' },
    });
    expect(customer.status()).toBe(201);
    const { data: buyer } = await customer.json();
    const serviceInput = { name: 'Original service', unit: 'HOUR', amountInCents: 15000 };
    const service = await first.post(root + '/services', { headers, data: serviceInput });
    expect(service.status()).toBe(201);
    const { data: catalog } = await service.json();
    const servicePath = root + '/services/' + catalog.id;

    const foreign = await second.post(otherRoot + '/services', { headers: outsider.headers, data: serviceInput });
    expect(foreign.status()).toBe(201);
    const { data: foreignService } = await foreign.json();

    const created = await first.post(root + '/quotes', {
      headers,
      data: { customerId: buyer.id, title: 'E2E Catalog Quote' },
    });
    expect(created.status()).toBe(201);
    let { data: quote } = await created.json();
    const path = root + '/quotes/' + quote.id;
    const add = (data) =>
      first.post(path + '/items', { headers, data: { version: quote.version, quantity: '2', ...data } });

    expect((await add({ catalogServiceId: foreignService.id })).status()).toBe(404);
    expect((await add({})).status()).toBe(400);
    const custom = { name: 'Material', unit: 'UNIT', unitAmountInCents: 2500 };
    expect((await add({ catalogServiceId: catalog.id, custom })).status()).toBe(400);

    const added = await add({ catalogServiceId: catalog.id });
    expect(added.status()).toBe(200);
    quote = (await added.json()).data;
    const original = quote.items[0];
    expect(original).toMatchObject({
      catalogServiceId: catalog.id,
      name: serviceInput.name,
      unitAmountInCents: 15000,
      totalInCents: 30000,
    });

    expect(
      (await first.patch(servicePath, { headers, data: { name: 'Updated service', amountInCents: 20000 } })).status(),
    ).toBe(200);
    const unchanged = await first.get(path, { headers });
    expect(unchanged.status()).toBe(200);
    expect((await unchanged.json()).data).toMatchObject({
      version: quote.version,
      totalInCents: 30000,
      items: [original],
    });

    const fresh = await add({ catalogServiceId: catalog.id });
    expect(fresh.status()).toBe(200);
    quote = (await fresh.json()).data;
    expect(quote.totalInCents).toBe(70000);
    expect(quote.items[1]).toMatchObject({ name: 'Updated service', unitAmountInCents: 20000, totalInCents: 40000 });

    expect((await first.post(servicePath + '/archive', { headers })).status()).toBe(200);
    expect((await add({ catalogServiceId: catalog.id })).status()).toBe(409);

    const replaced = await first.put(path + '/items/' + original.id, {
      headers,
      data: { version: quote.version, quantity: '3', custom },
    });
    expect(replaced.status()).toBe(200);
    quote = (await replaced.json()).data;
    expect(quote.totalInCents).toBe(47500);
    expect(quote.items[0]).toMatchObject({
      id: original.id,
      catalogServiceId: null,
      name: 'Material',
      totalInCents: 7500,
      position: 0,
    });

    const removed = await first.delete(path + '/items/' + original.id, {
      headers,
      data: { version: quote.version },
    });
    expect(removed.status()).toBe(200);
    quote = (await removed.json()).data;
    expect(quote.totalInCents).toBe(40000);
    expect(quote.items).toHaveLength(1);
    expect(quote.items[0]).toMatchObject({ catalogServiceId: catalog.id, position: 0, unitAmountInCents: 20000 });

    const persisted = await first.get(path, { headers });
    expect(persisted.status()).toBe(200);
    expect((await persisted.json()).data).toMatchObject({
      version: quote.version,
      totalInCents: 40000,
      items: quote.items,
    });
  } finally {
    await first.dispose();
    await second.dispose();
  }
});

test('converts an approved quote, consumes materials once and reconciles receivables', async ({ page, playwright }) => {
  const ownerClient = await playwright.request.newContext();
  const publicClient = await playwright.request.newContext();

  try {
    const email = await register(ownerClient);
    const owner = await createOwner(ownerClient, email);
    const root = apiOrigin + '/api/organizations/' + owner.organizationId;
    const headers = owner.headers;
    const publicRoot = apiOrigin + '/api/public/quotes';
    const customer = await ownerClient.post(root + '/customers', {
      headers,
      data: {
        name: 'E2E Execution Customer',
        phone: '34999999999',
        defaultServiceAddress: 'Fixture address, 100',
      },
    });
    expect(customer.status()).toBe(201);
    const { data: buyer } = await customer.json();

    const createdProduct = await ownerClient.post(root + '/products', {
      headers,
      data: {
        name: 'E2E Tracked Cable',
        unit: 'METER',
        amountInCents: 4000,
        costAmountInCents: 1800,
      },
    });
    expect(createdProduct.status()).toBe(201);
    const { data: product } = await createdProduct.json();
    const productPath = root + '/products/' + product.id;
    const inventoryPath = productPath + '/inventory';

    expect(
      (
        await ownerClient.put(inventoryPath, {
          headers,
          data: { enabled: true, minimumInThousandths: 1000 },
        })
      ).status(),
    ).toBe(200);

    async function moveStock(deltaInThousandths, reason) {
      const response = await ownerClient.post(inventoryPath + '/movements', {
        headers,
        data: { requestId: randomUUID(), deltaInThousandths, reason },
      });
      expect(response.status()).toBe(200);

      return (await response.json()).data;
    }

    async function readStock() {
      const response = await ownerClient.get(inventoryPath, { headers });
      expect(response.status()).toBe(200);

      return (await response.json()).data;
    }

    await moveStock(1500, 'Initial material stock');

    const lockedUnit = await ownerClient.patch(productPath, { headers, data: { unit: 'PACKAGE' } });
    expect(lockedUnit.status()).toBe(409);
    expect((await lockedUnit.json()).error.code).toBe('CATALOG_PRODUCT_UNIT_LOCKED');

    const created = await ownerClient.post(root + '/quotes', {
      headers,
      data: {
        customerId: buyer.id,
        title: 'E2E Execution Quote',
        paymentCondition: 'DOWN_PAYMENT_AND_BALANCE',
        downPaymentPercentage: 30,
      },
    });
    expect(created.status()).toBe(201);
    let { data: quote } = await created.json();
    const path = root + '/quotes/' + quote.id;

    const added = await ownerClient.post(path + '/items', {
      headers,
      data: {
        version: quote.version,
        quantity: '1',
        custom: { name: 'Fixture installation', unit: 'SERVICE', unitAmountInCents: 1 },
      },
    });
    expect(added.status()).toBe(200);
    quote = (await added.json()).data;

    for (const quantity of ['1.5', '1']) {
      const material = await ownerClient.post(path + '/items', {
        headers,
        data: { version: quote.version, quantity, catalogProductId: product.id },
      });
      expect(material.status()).toBe(200);
      quote = (await material.json()).data;
    }

    expect(quote.totalInCents).toBe(10001);
    expect(quote.items.slice(1)).toMatchObject([
      { catalogProductId: product.id, unitCostInCents: 1800, quantityInThousandths: 1500 },
      { catalogProductId: product.id, unitCostInCents: 1800, quantityInThousandths: 1000 },
    ]);

    const updatedProduct = await ownerClient.patch(productPath, {
      headers,
      data: { amountInCents: 5000, costAmountInCents: 3000 },
    });
    expect(updatedProduct.status()).toBe(200);
    expect(await readStock()).toMatchObject({ balanceInThousandths: 1500 });

    expect((await ownerClient.post(root + '/work-orders', { headers, data: { quoteId: quote.id } })).status()).toBe(
      409,
    );

    const sent = await ownerClient.post(path + '/send', { headers, data: { version: quote.version } });
    expect(sent.status()).toBe(200);
    quote = (await sent.json()).data;
    const expiresAt = new Date(Date.now() + 86400000).toISOString();

    async function share() {
      const response = await ownerClient.post(path + '/share', {
        headers,
        data: { version: quote.version, expiresAt },
      });
      expect(response.status()).toBe(201);
      const { data } = await response.json();
      const token = new URLSearchParams(new URL(data.url).hash.slice(1)).get('token');
      expect(token).toMatch(/^[a-f0-9]{64}$/);

      return token;
    }

    const oldToken = await share();
    const token = await share();
    expect((await publicClient.post(publicRoot + '/resolve', { data: { token: oldToken } })).status()).toBe(404);

    const shared = await publicClient.post(publicRoot + '/resolve', { data: { token } });
    expect(shared.status()).toBe(200);
    expect(shared.headers()['cache-control']).toContain('no-store');
    const { data: visible } = await shared.json();
    expect(visible).toMatchObject({ status: 'SENT', canDecide: true, totalInCents: 10001 });
    for (const field of ['organizationId', 'customerId', 'customerEmail', 'customerPhone', 'createdById']) {
      expect(visible).not.toHaveProperty(field);
    }

    for (const item of visible.items) {
      expect(item).not.toHaveProperty('unitCostInCents');
      expect(item).not.toHaveProperty('catalogProductId');
    }

    const decision = { token, version: quote.version };
    const approvals = await Promise.all([
      publicClient.post(publicRoot + '/approve', { data: decision }),
      publicClient.post(publicRoot + '/approve', { data: decision }),
    ]);
    for (const response of approvals) {
      expect(response.status()).toBe(200);
      expect((await response.json()).data.status).toBe('APPROVED');
    }
    expect((await publicClient.post(publicRoot + '/decline', { data: decision })).status()).toBe(409);

    const orders = await ownerClient.get(root + '/work-orders', { headers });
    expect(orders.status()).toBe(200);
    const { data: orderPage } = await orders.json();
    expect(orderPage.items).toHaveLength(1);
    let order = orderPage.items[0];
    expect(order).toMatchObject({ quoteId: quote.id, status: 'OPEN', totalInCents: 10001 });

    const repeated = await ownerClient.post(root + '/work-orders', { headers, data: { quoteId: quote.id } });
    expect(repeated.status()).toBe(200);
    expect((await repeated.json()).data.id).toBe(order.id);
    const orderPath = root + '/work-orders/' + order.id;
    const detail = await ownerClient.get(orderPath, { headers });
    expect(detail.status()).toBe(200);
    order = (await detail.json()).data;
    expect(order.items.slice(1)).toMatchObject([
      { catalogProductId: product.id, unitCostInCents: 1800, quantityInThousandths: 1500 },
      { catalogProductId: product.id, unitCostInCents: 1800, quantityInThousandths: 1000 },
    ]);
    expect(await readStock()).toMatchObject({ balanceInThousandths: 1500 });

    const notificationPath = root + '/notifications';
    const notifications = await ownerClient.get(notificationPath, { headers });
    expect(notifications.status()).toBe(200);
    const { data: inbox } = await notifications.json();
    const approvalsInInbox = inbox.items.filter((entry) => entry.type === 'QUOTE_APPROVED');
    expect(approvalsInInbox).toHaveLength(1);
    expect(approvalsInInbox[0]).toMatchObject({ href: '/work-orders/' + order.id, readAt: null });
    expect(inbox.unreadCount).toBeGreaterThan(0);

    expect(
      (await ownerClient.post(notificationPath + '/' + approvalsInInbox[0].id + '/read', { headers })).status(),
    ).toBe(204);
    const read = await ownerClient.get(notificationPath, { headers });
    expect(read.status()).toBe(200);
    const { data: readInbox } = await read.json();
    expect(readInbox.items.find((entry) => entry.id === approvalsInInbox[0].id).readAt).not.toBeNull();
    expect((await ownerClient.post(notificationPath + '/read-all', { headers })).status()).toBe(204);
    const cleared = await ownerClient.get(notificationPath, { headers });
    expect(cleared.status()).toBe(200);
    expect((await cleared.json()).data.unreadCount).toBe(0);

    async function receivables() {
      const response = await ownerClient.get(root + '/receivables', { headers });
      expect(response.status()).toBe(200);

      return (await response.json()).data.items;
    }

    expect(await receivables()).toMatchObject([{ workOrderId: order.id, kind: 'DOWN_PAYMENT', amountInCents: 3000 }]);
    expect(
      (await ownerClient.post(orderPath + '/complete', { headers, data: { version: order.version } })).status(),
    ).toBe(409);

    const started = await ownerClient.post(orderPath + '/start', { headers, data: { version: order.version } });
    expect(started.status()).toBe(200);
    order = (await started.json()).data;
    expect(order.status).toBe('IN_PROGRESS');

    const blocked = await ownerClient.post(orderPath + '/complete', { headers, data: { version: order.version } });
    expect(blocked.status()).toBe(409);
    expect((await blocked.json()).error.code).toBe('WORK_ORDER_INSUFFICIENT_INVENTORY');
    expect(await readStock()).toMatchObject({ balanceInThousandths: 1500 });
    const unchangedOrder = await ownerClient.get(orderPath, { headers });
    expect((await unchangedOrder.json()).data).toMatchObject({ status: 'IN_PROGRESS', version: order.version });
    expect(await receivables()).toHaveLength(1);

    await moveStock(1500, 'Material replenishment');

    const completion = await Promise.all([
      ownerClient.post(orderPath + '/complete', { headers, data: { version: order.version } }),
      ownerClient.post(orderPath + '/complete', { headers, data: { version: order.version } }),
    ]);
    expect(completion.map((response) => response.status()).sort()).toEqual([200, 409]);
    const completed = completion.find((response) => response.status() === 200);
    order = (await completed.json()).data;
    expect(order.status).toBe('COMPLETED');
    expect(await readStock()).toMatchObject({ balanceInThousandths: 500 });
    const stockHistory = await ownerClient.get(inventoryPath + '/movements', { headers });
    expect(stockHistory.status()).toBe(200);
    const automaticMovements = (await stockHistory.json()).data.items.filter((item) => item.workOrderId === order.id);
    expect(automaticMovements).toMatchObject([{ deltaInThousandths: -2500, balanceInThousandths: 500 }]);

    const disallowedReversal = await ownerClient.post(
      inventoryPath + '/movements/' + automaticMovements[0].id + '/reverse',
      { headers, data: { requestId: randomUUID(), reason: 'Reject automatic reversal' } },
    );
    expect(disallowedReversal.status()).toBe(409);

    const amounts = await receivables();
    expect(amounts).toHaveLength(2);
    expect(amounts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ workOrderId: order.id, kind: 'DOWN_PAYMENT', amountInCents: 3000 }),
        expect.objectContaining({ workOrderId: order.id, kind: 'REMAINING_BALANCE', amountInCents: 7001 }),
      ]),
    );
    expect(amounts.reduce((sum, entry) => sum + entry.amountInCents, 0)).toBe(10001);
    expect(
      (await ownerClient.post(orderPath + '/complete', { headers, data: { version: order.version } })).status(),
    ).toBe(409);
    expect(await receivables()).toHaveLength(2);
    expect(await readStock()).toMatchObject({ balanceInThousandths: 500 });

    const overviewResponse = await ownerClient.get(root + '/inventory/overview', {
      headers,
      params: { page: 1, limit: 20, filter: 'REPLENISH' },
    });
    expect(overviewResponse.status()).toBe(200);
    const { data: overview } = await overviewResponse.json();
    expect(overview.summary).toMatchObject({
      tracked: 1,
      replenishment: 1,
      outOfStock: 0,
      currentCostInCents: '1500',
    });
    expect(overview.items).toMatchObject([{ productId: product.id, balanceInThousandths: 500 }]);
    expect(overview.profitability).toMatchObject({
      completedOrders: 1,
      knownItems: 2,
      unknownItems: 1,
      salesInCents: '10000',
      costInCents: '4500',
      contributionInCents: '5500',
    });

    await test.step('Exercise concurrent authenticated reads and record bounded latency', async () => {
      const resources = ['/products', '/inventory/overview', '/work-orders', '/receivables'];
      const samples = new Map(resources.map((resource) => [resource, []]));

      // Six bounded bursts of eight reads against populated synthetic data.
      // This is a regression check, not a capacity or sustained-load benchmark.
      for (let round = 0; round < 6; round++) {
        await Promise.all(
          [...resources, ...resources].map(async (resource) => {
            const started = performance.now();
            const response = await ownerClient.get(root + resource, { headers, timeout: 8000 });
            const duration = Math.round(performance.now() - started);

            expect(response.status(), resource).toBe(200);
            expect(response.headers()['cache-control']).toContain('no-store');
            expect((await response.json()).success).toBe(true);
            samples.get(resource).push(duration);
          }),
        );
      }

      for (const [resource, durations] of samples) {
        const ordered = durations.sort((left, right) => left - right);
        const percentile = (quantile) => ordered[Math.ceil(ordered.length * quantile) - 1];
        const p95 = percentile(0.95);
        console.info(
          'Isolated read regression:',
          JSON.stringify({
            resource,
            count: ordered.length,
            concurrency: 8,
            p50: percentile(0.5),
            p95,
            max: ordered.at(-1),
          }),
        );
        expect(p95, resource + ' isolated read latency (ms)').toBeLessThan(5000);
      }
    });

    const balance = amounts.find((entry) => entry.kind === 'REMAINING_BALANCE');
    const paymentPath = root + '/receivables/' + balance.id;
    const payment = {
      version: balance.version,
      requestId: randomUUID(),
      amountInCents: 2500,
      method: 'PIX',
      receivedAt: new Date().toISOString(),
    };
    const recorded = await ownerClient.post(paymentPath + '/payments', { headers, data: payment });
    expect(recorded.status()).toBe(200);
    const { data: receipt } = await recorded.json();
    expect(receipt.receivable).toMatchObject({
      receivedInCents: 2500,
      balanceInCents: 4501,
      status: 'PARTIALLY_PAID',
    });
    const replay = await ownerClient.post(paymentPath + '/payments', { headers, data: payment });
    expect(replay.status()).toBe(200);
    expect((await replay.json()).data.payment.id).toBe(receipt.payment.id);
    expect(
      (
        await ownerClient.post(paymentPath + '/payments', {
          headers,
          data: { ...payment, amountInCents: 2501 },
        })
      ).status(),
    ).toBe(409);

    const finalPayment = {
      ...payment,
      requestId: randomUUID(),
      version: receipt.receivable.version,
      amountInCents: 4501,
    };
    expect(
      (
        await ownerClient.post(paymentPath + '/payments', {
          headers,
          data: { ...finalPayment, amountInCents: 4502 },
        })
      ).status(),
    ).toBe(409);
    const settled = await ownerClient.post(paymentPath + '/payments', { headers, data: finalPayment });
    expect(settled.status()).toBe(200);
    const { data: settlement } = await settled.json();
    expect(settlement.receivable).toMatchObject({
      receivedInCents: 7001,
      balanceInCents: 0,
      status: 'PAID',
    });

    const reversePath = paymentPath + '/payments/' + settlement.payment.id + '/reverse';
    const reversed = await ownerClient.post(reversePath, {
      headers,
      data: { version: settlement.receivable.version, reason: 'Fixture payment reversal' },
    });
    expect(reversed.status()).toBe(200);
    const { data: reversal } = await reversed.json();
    expect(reversal.receivable).toMatchObject({
      receivedInCents: 2500,
      balanceInCents: 4501,
      status: 'PARTIALLY_PAID',
    });
    expect(reversal.payment.reversedAt).not.toBeNull();
    expect(
      (
        await ownerClient.post(reversePath, {
          headers,
          data: { version: reversal.receivable.version, reason: 'Duplicate reversal' },
        })
      ).status(),
    ).toBe(409);

    const ledger = await ownerClient.get(paymentPath + '/payments', { headers });
    expect(ledger.status()).toBe(200);
    const { data: history } = await ledger.json();
    expect(history.items).toHaveLength(2);
    expect(history.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: receipt.payment.id, reversedAt: null }),
        expect.objectContaining({ id: settlement.payment.id, reversedAt: reversal.payment.reversedAt }),
      ]),
    );
    const persisted = await ownerClient.get(paymentPath, { headers });
    expect(persisted.status()).toBe(200);
    expect((await persisted.json()).data).toMatchObject({
      receivedInCents: 2500,
      balanceInCents: 4501,
      status: 'PARTIALLY_PAID',
    });

    await test.step('Inspect real inventory on the authenticated browser and reverse a manual entry', async () => {
      const manual = await moveStock(250, 'E2E correction to reverse');
      await page.goto('/login');
      await page.getByLabel('E-mail', { exact: true }).fill(email);
      await page.getByLabel('Senha', { exact: true }).fill(password);
      await page.getByRole('button', { name: 'Entrar', exact: true }).click();
      await expect(page).toHaveURL(/\/dashboard$/);
      await page.goto('/products-catalog/inventory');

      const main = page.getByRole('main');

      await expect(main.getByRole('heading', { name: 'Visão de estoque' })).toBeVisible();
      await expect(main.getByText('55,00%', { exact: true })).toBeVisible();
      await main
        .getByRole('group', { name: 'Filtros de estoque' })
        .getByRole('button', {
          name: 'Reposição necessária',
        })
        .click();
      await expect(main.getByRole('cell', { name: 'Reposição necessária' })).toBeVisible();
      await main.getByRole('link', { name: product.name, exact: true }).click();
      await expect(main.getByRole('heading', { name: 'Estoque', exact: true })).toBeVisible();
      await expect(main.getByRole('link', { name: 'Ordem de serviço', exact: true })).toHaveAttribute(
        'href',
        '/work-orders/' + order.id,
      );
      await main
        .getByRole('listitem')
        .filter({ hasText: 'E2E correction to reverse' })
        .getByRole('button', {
          name: 'Estornar',
          exact: true,
        })
        .click();
      await main.getByLabel('Justificativa do estorno', { exact: true }).fill('Correct material adjustment');
      await main.getByRole('button', { name: 'Confirmar estorno' }).click();
      await expect(main.getByText('Estorno de movimentação anterior', { exact: true })).toBeVisible();
      await expect(main.getByText('Estornada', { exact: true })).toBeVisible();
      expect(await readStock()).toMatchObject({ balanceInThousandths: 500 });

      const historyResponse = await ownerClient.get(inventoryPath + '/movements', { headers });
      expect(historyResponse.status()).toBe(200);
      const history = (await historyResponse.json()).data.items;
      expect(history.filter((item) => item.reversalOfId === manual.id)).toMatchObject([
        { deltaInThousandths: -250, balanceInThousandths: 500 },
      ]);
      expect(history.find((item) => item.id === manual.id)).toMatchObject({ isReversed: true });
    });
  } finally {
    await ownerClient.dispose();
    await publicClient.dispose();
  }
});

test('protects team administration and notification access across organizations', async ({ playwright }) => {
  const first = await playwright.request.newContext();
  const second = await playwright.request.newContext();

  try {
    const email = await register(first);
    const owner = await createOwner(first, email);
    const outsiderEmail = await register(second);
    const outsider = await createOwner(second, outsiderEmail);
    const root = apiOrigin + '/api/organizations/' + owner.organizationId;
    const otherRoot = apiOrigin + '/api/organizations/' + outsider.organizationId;
    const headers = owner.headers;

    const members = await first.get(root + '/members', { headers });
    expect(members.status()).toBe(200);
    const { data: team } = await members.json();
    expect(team.items).toHaveLength(1);
    expect(team.items[0]).toMatchObject({ role: 'OWNER' });

    expect((await first.delete(root + '/members/' + team.items[0].id, { headers })).status()).toBe(403);
    expect((await first.post(root + '/invitations', { headers, data: { email } })).status()).toBe(409);

    for (const suffix of ['/members', '/invitations', '/notifications']) {
      expect((await second.get(root + suffix, { headers: outsider.headers })).status()).toBe(403);
    }

    expect((await second.post(root + '/invitations', { headers: outsider.headers, data: { email } })).status()).toBe(
      403,
    );
    expect((await second.delete(root + '/members/' + team.items[0].id, { headers: outsider.headers })).status()).toBe(
      403,
    );
    expect((await second.post(root + '/notifications/read-all', { headers: outsider.headers })).status()).toBe(403);
    expect((await second.post(root + '/notifications/stream-ticket', { headers: outsider.headers })).status()).toBe(
      403,
    );

    const invitations = await first.get(root + '/invitations', { headers });
    expect(invitations.status()).toBe(200);
    expect((await invitations.json()).data.items).toEqual([]);
    const otherMembers = await second.get(otherRoot + '/members', { headers: outsider.headers });
    expect(otherMembers.status()).toBe(200);
    expect((await otherMembers.json()).data.items).toHaveLength(1);

    const mine = await first.get(apiOrigin + '/api/organizations/mine', { headers });
    expect(mine.status()).toBe(200);
    expect((await mine.json()).data.items).toEqual([
      expect.objectContaining({ id: owner.organizationId, role: 'OWNER' }),
    ]);
  } finally {
    await first.dispose();
    await second.dispose();
  }
});

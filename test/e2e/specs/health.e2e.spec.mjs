import { apiOrigin, expect, test } from '../support/fullStack.fixture.mjs';

test('reports unauthenticated liveness and database readiness without disclosing infrastructure', async ({ playwright }) => {
  const client = await playwright.request.newContext({ timeout: 10000 });

  try {
    for (const endpoint of ['live', 'ready']) {
      const response = await client.get(apiOrigin + '/api/health/' + endpoint);
      expect(response.status()).toBe(200);
      expect(response.headers()['cache-control']).toBe('no-store');
      expect(response.headers()['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
      expect(await response.json()).toEqual({ statusCode: 200, success: true, data: { status: 'ok' } });
    }

    // Small burst regression, not a production throughput or capacity benchmark.
    const results = await Promise.all(
      Array.from({ length: 8 }, () => client.get(apiOrigin + '/api/health/ready')),
    );

    for (const response of results) {
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ statusCode: 200, success: true, data: { status: 'ok' } });
    }
  } finally {
    await client.dispose();
  }
});

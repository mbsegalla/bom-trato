import { apiOrigin, appOrigin, expect, test } from '../support/fullStack.fixture.mjs';

test('protects public token pages and API responses with security and cache headers', async ({ playwright }) => {
  const client = await playwright.request.newContext({ timeout: 10000 });

  try {
    for (const path of [
      '/login',
      '/register',
      '/reset-password',
      '/verify-email',
      '/quote-share',
      '/avaliar',
      '/acompanhar',
      '/pagar',
      '/mercado-pago/conectar',
    ]) {
      const response = await client.get(appOrigin + path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(200);
      const headers = response.headers();

      expect(headers['cache-control'], path).toContain('no-store');
      expect(headers['referrer-policy'], path).toBe('no-referrer');
      expect(headers['x-robots-tag'], path).toBe('noindex, nofollow, noarchive');
      expect(headers['x-content-type-options'], path).toBe('nosniff');
      expect(headers['x-frame-options'], path).toBe('DENY');
      expect(headers['x-powered-by'], path).toBeUndefined();
    }

    const publicPage = await client.get(appOrigin + '/');
    expect(publicPage.status()).toBe(200);
    expect(publicPage.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(publicPage.headers()['x-frame-options']).toBe('DENY');
    expect(publicPage.headers()['x-powered-by']).toBeUndefined();

    for (const [path, status] of [
      ['/api/health/live', 200],
      ['/api/legal/current', 200],
      ['/api/auth/me', 401],
      ['/api/missing-security-fixture', 404],
    ]) {
      const response = await client.get(apiOrigin + path);
      expect(response.status(), path).toBe(status);
      const headers = response.headers();

      expect(headers['cache-control'], path).toContain('no-store');
      expect(headers['referrer-policy'], path).toBe('no-referrer');
      expect(headers['x-content-type-options'], path).toBe('nosniff');
      expect(headers['x-frame-options'], path).toBe('DENY');
      expect(headers['x-powered-by'], path).toBeUndefined();
    }
  } finally {
    await client.dispose();
  }
});

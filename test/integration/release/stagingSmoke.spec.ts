import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseHttpsOrigin, runReleaseSmoke } from '../../../scripts/release/stagingSmoke.mjs';

const frontend = 'https://web.example.invalid';
const api = 'https://api.example.invalid';

function response(url: string, init?: RequestInit): Response {
  const path = new URL(url).pathname;
  const isApi = url.startsWith(api);
  const headers = new Headers({
    'x-frame-options': 'DENY',
    'x-content-type-options': 'nosniff',
    'referrer-policy': !isApi && path === '/' ? 'strict-origin-when-cross-origin' : 'no-referrer',
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex, nofollow, noarchive',
  });

  if (init?.headers && new Headers(init.headers).get('Origin') === frontend) {
    headers.set('access-control-allow-origin', frontend);
    headers.set('access-control-allow-credentials', 'true');
  }

  const status = path === '/api/auth/me' ? 401 : 200;
  const body = path.startsWith('/api/health/')
    ? JSON.stringify({ statusCode: 200, success: true, data: { status: 'ok' } })
    : '';

  return new Response(body, { status, headers });
}

describe('read-only release smoke checks', () => {
  it('accepts only credential-free HTTPS origins before performing requests', async () => {
    assert.equal(parseHttpsOrigin(frontend + '/'), frontend);

    for (const invalid of [
      'http://web.example.invalid',
      'https://user:password@web.example.invalid',
      frontend + '/private',
      frontend + '?token=fixture',
      frontend + '#fixture',
    ]) {
      assert.throws(() => parseHttpsOrigin(invalid));
    }

    let requests = 0;
    const transport: typeof fetch = async () => {
      requests++;
      throw new Error('Unexpected request');
    };

    await assert.rejects(runReleaseSmoke(frontend, 'http://api.example.invalid', transport));
    assert.equal(requests, 0);
  });

  it('checks all six contracts without credentials, redirects or writes', async () => {
    const calls: string[] = [];
    const transport: typeof fetch = async (input, init) => {
      const url = String(input);
      calls.push(url);
      assert.equal(init?.method, 'GET');
      assert.equal(init?.redirect, 'manual');
      assert.equal(init?.credentials, 'omit');
      assert.equal(new Headers(init?.headers).has('Authorization'), false);

      return response(url, init);
    };

    const results = await runReleaseSmoke(frontend, api, transport);

    assert.equal(results.length, 6);
    assert.equal(
      results.every((result) => result.ok),
      true,
    );
    assert.equal(calls.length, 6);
  });

  it('fails closed on redirects, invalid readiness, missing CORS, and network errors without exposing bodies', async () => {
    const transport: typeof fetch = async (input, init) => {
      const url = String(input);

      if (url.endsWith('/reset-password')) {
        return new Response('', { status: 302, headers: { Location: frontend + '/?token=private-fixture' } });
      }

      if (url.endsWith('/api/health/ready')) {
        return new Response(JSON.stringify({ statusCode: 200, success: true, data: { status: 'private-fixture' } }), {
          status: 200,
        });
      }

      if (url.endsWith('/api/auth/me')) {
        throw new Error('private-fixture');
      }

      return response(url, init);
    };

    const results = await runReleaseSmoke(frontend, api, transport);

    assert.equal(results.filter((result) => !result.ok).length, 3);
    assert.ok(results.some((result) => result.issues.includes('Unexpected health response envelope')));
    assert.ok(
      results.some((result) => result.issues.includes('Unexpected or missing header: access-control-allow-origin')),
    );
    assert.equal(JSON.stringify(results).includes('private-fixture'), false);
  });
});

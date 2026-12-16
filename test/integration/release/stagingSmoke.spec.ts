import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseHttpsOrigin, runReleaseSmoke } from '../../../scripts/release/stagingSmoke.mjs';

const frontend = 'https://web.example.invalid';
const api = 'https://api.example.invalid';
const publicPaths = [
  '/',
  '/profissionais',
  '/solucoes',
  '/solucoes/eletricistas',
  '/solucoes/encanadores',
  '/solucoes/tecnicos-de-manutencao',
  '/solucoes/limpeza-e-conservacao',
  '/termos',
  '/privacidade',
];

function envelope(data: unknown): string {
  return JSON.stringify({ statusCode: 200, success: true, data });
}

function response(url: string, init?: RequestInit, live = false): Response {
  const parsed = new URL(url);
  const path = parsed.pathname;
  const isApi = parsed.origin === api;
  const sensitive = path === '/reset-password' || path === '/quote-share';
  const headers = new Headers({
    'x-frame-options': 'DENY',
    'x-content-type-options': 'nosniff',
    'referrer-policy': isApi || sensitive ? 'no-referrer' : 'strict-origin-when-cross-origin',
    'cache-control': 'no-store',
  });

  if (sensitive) headers.set('x-robots-tag', 'noindex, nofollow, noarchive');

  if (init?.headers && new Headers(init.headers).get('Origin') === frontend) {
    headers.set('access-control-allow-origin', frontend);
    headers.set('access-control-allow-credentials', 'true');
  }

  let body = '';
  if (path.startsWith('/api/health/')) {
    body = envelope({ status: 'ok' });
  } else if (path === '/api/plans') {
    body = envelope([
      { code: 'fixture', prices: [{ currency: 'brl', amountInCents: 4900, interval: 'MONTH', intervalCount: 1 }] },
    ]);
  } else if (path === '/api/legal/current') {
    body = envelope({
      terms: { version: '1.0', effectiveAt: '2026-10-10T00:00:00.000Z', path: '/termos' },
      privacy: { version: '1.0', effectiveAt: '2026-10-10T00:00:00.000Z', path: '/privacidade' },
    });
  } else if (path === '/api/public/professionals') {
    body = envelope({ items: [], page: 1, hasMore: false });
  } else if (path === '/robots.txt') {
    body = 'User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /api/\n';
    if (live) body += 'Sitemap: ' + frontend + '/sitemap.xml\n';
  } else if (path === '/sitemap.xml') {
    body =
      '<urlset>' +
      (live ? publicPaths.map((entry) => '<url><loc>' + frontend + entry + '</loc></url>').join('') : '') +
      '</urlset>';
  } else if (publicPaths.includes(path)) {
    const robots = live ? (parsed.search ? 'noindex, follow' : 'index, follow') : 'noindex, nofollow';
    body = '<meta name="robots" content="' + robots + '"><link rel="canonical" href="' + frontend + path + '">';
  }

  return new Response(body, { status: path === '/api/auth/me' ? 401 : 200, headers });
}

describe('read-only release smoke checks', () => {
  it('accepts only credential-free HTTPS origins and valid publication modes before performing requests', async () => {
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
    await assert.rejects(runReleaseSmoke(frontend, api, transport, 'invalid'));
    assert.equal(requests, 0);
  });

  for (const mode of ['preview', 'live']) {
    it('checks all twenty contracts without credentials, redirects or writes in ' + mode, async () => {
      const calls: string[] = [];
      const transport: typeof fetch = async (input, init) => {
        const url = String(input);
        calls.push(url);
        assert.equal(init?.method, 'GET');
        assert.equal(init?.redirect, 'manual');
        assert.equal(init?.credentials, 'omit');
        assert.equal(new Headers(init?.headers).has('Authorization'), false);
        assert.equal(new Headers(init?.headers).has('Cookie'), false);

        return response(url, init, mode === 'live');
      };

      const results = await runReleaseSmoke(frontend, api, transport, mode);

      assert.equal(results.length, 20);
      assert.deepEqual(
        results.filter((result) => !result.ok),
        [],
      );
      assert.equal(calls.length, 20);
    });
  }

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

  it('rejects live indexing and sitemap exposure in preview, or preview restrictions in live', async () => {
    for (const mode of ['preview', 'live']) {
      const transport: typeof fetch = async (input, init) => response(String(input), init, mode !== 'live');
      const results = await runReleaseSmoke(frontend, api, transport, mode);
      const failed = results.filter((result) => !result.ok);
      assert.equal(failed.length, 12);
      assert.ok(failed.some((result) => result.issues.includes('Unexpected public indexing policy')));
      assert.ok(failed.some((result) => result.issues.includes('Unexpected robots.txt publication policy')));
      assert.ok(failed.some((result) => result.issues.includes('Unexpected sitemap publication policy')));
    }
  });

  it('rejects wrong canonical origins, private sitemap URLs, unavailable plans and malformed legal or directory data', async () => {
    const transport: typeof fetch = async (input, init) => {
      const url = String(input);
      const original = response(url, init, true);
      let body: string | undefined;

      if (url === frontend + '/solucoes') {
        body = '<link rel="canonical" href="https://private-fixture.invalid/solucoes">';
      } else if (url.endsWith('/sitemap.xml')) {
        body = (await original.text()).replace(
          '</urlset>',
          '<url><loc>' + frontend + '/dashboard</loc></url></urlset>',
        );
      } else if (url.endsWith('/api/plans')) {
        body = envelope([]);
      } else if (url.endsWith('/api/legal/current')) {
        body = envelope({ terms: { version: '1.0', effectiveAt: 'private-fixture', path: '/termos' } });
      } else if (url.includes('/api/public/professionals?')) {
        body = envelope({ items: [], page: 2, hasMore: false });
      }

      return body === undefined ? original : new Response(body, { status: original.status, headers: original.headers });
    };

    const failed = (await runReleaseSmoke(frontend, api, transport, 'live')).filter((result) => !result.ok);
    assert.equal(failed.length, 5);
    assert.equal(JSON.stringify(failed).includes('private-fixture'), false);
  });
});

import { pathToFileURL } from 'node:url';

import { buildPublicationChecks } from './publicReleaseChecks.mjs';

/**
 * @param {string} value
 * @returns {string}
 */
export function parseHttpsOrigin(value) {
  const url = new URL(value);

  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Use an HTTPS origin without credentials, paths, queries or fragments.');
  }

  return url.origin;
}

/**
 * @param {Response} response
 * @param {Record<string, string>} expected
 * @returns {string[]}
 */
function verifyHeaders(response, expected) {
  return Object.entries(expected)
    .filter(([name, value]) => response.headers.get(name)?.toLowerCase() !== value.toLowerCase())
    .map(([name]) => 'Unexpected or missing header: ' + name);
}

/**
 * @param {string} frontendUrl
 * @param {string} apiUrl
 * @param {typeof fetch} transport
 * @param {string} publicationMode
 */
export async function runReleaseSmoke(frontendUrl, apiUrl, transport = fetch, publicationMode = 'preview') {
  const frontend = parseHttpsOrigin(frontendUrl);
  const api = parseHttpsOrigin(apiUrl);
  const common = {
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
  };
  const sensitive = {
    ...common,
    'referrer-policy': 'no-referrer',
    'x-robots-tag': 'noindex, nofollow, noarchive',
  };
  const apiHeaders = {
    ...common,
    'referrer-policy': 'no-referrer',
  };
  const checks = [
    ...buildPublicationChecks(frontend, api, publicationMode),
    {
      name: 'Password reset page',
      url: frontend + '/reset-password',
      status: 200,
      headers: sensitive,
      noStore: true,
    },
    {
      name: 'Public quote token page',
      url: frontend + '/quote-share',
      status: 200,
      headers: sensitive,
      noStore: true,
    },
    {
      name: 'API liveness',
      url: api + '/api/health/live',
      status: 200,
      headers: apiHeaders,
      noStore: true,
      health: true,
    },
    {
      name: 'API database readiness and CORS',
      url: api + '/api/health/ready',
      status: 200,
      headers: apiHeaders,
      noStore: true,
      health: true,
      cors: frontend !== api,
    },
    {
      name: 'Unauthenticated session rejection',
      url: api + '/api/auth/me',
      status: 401,
      headers: apiHeaders,
      noStore: true,
    },
  ];
  const results = [];

  for (const check of checks) {
    /** @type {string[]} */
    const issues = [];

    try {
      const response = await transport(check.url, {
        method: 'GET',
        redirect: 'manual',
        credentials: 'omit',
        cache: 'no-store',
        headers: check.cors ? { Origin: frontend } : undefined,
        signal: AbortSignal.timeout(10000),
      });

      try {
        if (response.status !== check.status) {
          issues.push('Expected HTTP ' + check.status + ', received ' + response.status);
        }

        issues.push(...verifyHeaders(response, check.headers));

        if (response.headers.has('x-powered-by')) {
          issues.push('Framework identification header is present');
        }

        if (check.noStore && !response.headers.get('cache-control')?.toLowerCase().includes('no-store')) {
          issues.push('Missing no-store cache directive');
        }

        if (check.cors) {
          issues.push(
            ...verifyHeaders(response, {
              'access-control-allow-origin': frontend,
              'access-control-allow-credentials': 'true',
            }),
          );
        }

        if (check.validate && response.status === check.status) {
          issues.push(...(await check.validate(response)));
        }

        if (check.health && response.status === 200) {
          const body = await response.json();

          if (
            body?.statusCode !== 200 ||
            body?.success !== true ||
            body?.data?.status !== 'ok' ||
            Object.keys(body).some((key) => !['statusCode', 'success', 'data'].includes(key)) ||
            Object.keys(body.data).some((key) => key !== 'status')
          ) {
            issues.push('Unexpected health response envelope');
          }
        }
      } finally {
        if (response.body && !response.bodyUsed) {
          await response.body.cancel();
        }
      }
    } catch {
      // Do not log response bodies, redirect targets, infrastructure errors or credentials.
      issues.push('Request, timeout or response decoding failure');
    }

    results.push({ check: check.name, ok: issues.length === 0, issues });
  }

  return results;
}

async function main() {
  try {
    const args = process.argv.slice(2);

    if (args.length < 2 || args.length > 3) {
      throw new Error('Expected frontend and API HTTPS origins and optional publication mode.');
    }

    const results = await runReleaseSmoke(args[0], args[1], fetch, args[2] ?? 'preview');

    for (const result of results) {
      console.info((result.ok ? 'PASS ' : 'FAIL ') + result.check);

      for (const issue of result.issues) {
        console.error('  ' + issue);
      }
    }

    process.exitCode = results.every((result) => result.ok) ? 0 : 1;
  } catch {
    console.error('Usage: pnpm release:smoke <frontend HTTPS origin> <API HTTPS origin> [preview|live]');
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}

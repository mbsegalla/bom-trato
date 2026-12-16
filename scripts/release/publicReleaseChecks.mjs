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

function attribute(tag, name) {
  const pattern = /\s([a-z][a-z0-9:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

  for (const match of tag.matchAll(pattern)) {
    if (match[1].toLowerCase() === name) return match[2] ?? match[3];
  }

  return undefined;
}

async function verifyPage(response, canonical, index, follow) {
  const html = await response.text();
  const tags = html.match(/<(?:meta|link)\b[^>]*>/gi) ?? [];
  const robots = tags.filter((tag) => attribute(tag, 'name')?.toLowerCase() === 'robots');
  const canonicals = tags.filter((tag) => attribute(tag, 'rel')?.toLowerCase() === 'canonical');
  const directives = [
    ...robots.map((tag) => attribute(tag, 'content') ?? ''),
    response.headers.get('x-robots-tag') ?? '',
  ]
    .join(',')
    .toLowerCase()
    .split(/[,\s]+/);
  const issues = [];

  if (canonicals.length !== 1 || attribute(canonicals[0], 'href') !== canonical) {
    issues.push('Unexpected or missing canonical URL');
  }

  const noIndex = directives.includes('noindex') || directives.includes('none');
  const noFollow = directives.includes('nofollow') || directives.includes('none');

  if (noIndex === index || noFollow === follow) {
    issues.push('Unexpected public indexing policy');
  }

  return issues;
}

async function verifyRobots(response, frontend, live) {
  const lines = (await response.text()).split(/\r?\n/).map((line) => line.trim());
  const sitemaps = lines.filter((line) => /^sitemap\s*:/i.test(line));

  return lines.includes('Disallow: /dashboard') &&
    lines.includes('Disallow: /api/') &&
    (live ? sitemaps.length === 1 && sitemaps[0] === 'Sitemap: ' + frontend + '/sitemap.xml' : sitemaps.length === 0)
    ? []
    : ['Unexpected robots.txt publication policy'];
}

async function verifySitemap(response, frontend, live) {
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);
  const validDocument = /<urlset\b[^>]*>/.test(xml) && /<\/urlset>/.test(xml);
  const validUrls = urls.every((value) => {
    try {
      const url = new URL(value);
      return (
        url.origin === frontend &&
        !url.username &&
        !url.password &&
        !url.search &&
        !url.hash &&
        (publicPaths.includes(url.pathname) || /^\/profissionais\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(url.pathname))
      );
    } catch {
      return false;
    }
  });

  return validDocument &&
    validUrls &&
    (live ? publicPaths.every((path) => urls.includes(frontend + path)) : urls.length === 0)
    ? []
    : ['Unexpected sitemap publication policy'];
}

async function verifyApiData(response, valid, issue) {
  const body = await response.json();

  return body?.statusCode === 200 && body?.success === true && valid(body.data) ? [] : [issue];
}

function validPlans(data) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (plan) =>
        typeof plan?.code === 'string' &&
        plan.code.length > 0 &&
        Array.isArray(plan.prices) &&
        plan.prices.length > 0 &&
        plan.prices.every(
          (price) =>
            price?.currency === 'brl' &&
            Number.isSafeInteger(price.amountInCents) &&
            price.amountInCents >= 0 &&
            ['MONTH', 'YEAR'].includes(price.interval) &&
            Number.isSafeInteger(price.intervalCount) &&
            price.intervalCount > 0,
        ),
    )
  );
}

function validLegalDocuments(data) {
  return [
    ['terms', '/termos'],
    ['privacy', '/privacidade'],
  ].every(([key, path]) => {
    const document = data?.[key];

    return (
      document?.path === path &&
      typeof document.version === 'string' &&
      document.version.trim().length > 0 &&
      typeof document.effectiveAt === 'string' &&
      Number.isFinite(Date.parse(document.effectiveAt))
    );
  });
}

export function buildPublicationChecks(frontend, api, mode) {
  if (mode !== 'preview' && mode !== 'live') throw new Error('Expected preview or live publication mode.');

  const live = mode === 'live';
  const headers = { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' };
  const publicHeaders = { ...headers, 'referrer-policy': 'strict-origin-when-cross-origin' };
  const apiHeaders = { ...headers, 'referrer-policy': 'no-referrer' };
  const apiCheck = (name, path, valid, issue) => ({
    name,
    url: api + path,
    status: 200,
    headers: apiHeaders,
    noStore: true,
    validate: (response) => verifyApiData(response, valid, issue),
  });

  return [
    ...publicPaths.map((path) => ({
      name: 'Public page ' + path,
      url: frontend + path,
      status: 200,
      headers: publicHeaders,
      validate: (response) => verifyPage(response, frontend + path, live, live),
    })),
    {
      name: 'Filtered directory indexing',
      url: frontend + '/profissionais?state=MG',
      status: 200,
      headers: publicHeaders,
      validate: (response) => verifyPage(response, frontend + '/profissionais', false, live),
    },
    {
      name: 'Robots publication policy',
      url: frontend + '/robots.txt',
      status: 200,
      headers: publicHeaders,
      validate: (response) => verifyRobots(response, frontend, live),
    },
    {
      name: 'Sitemap publication policy',
      url: frontend + '/sitemap.xml',
      status: 200,
      headers: publicHeaders,
      validate: (response) => verifySitemap(response, frontend, live),
    },
    apiCheck('Public plan availability', '/api/plans', validPlans, 'Missing or invalid published BRL prices'),
    apiCheck('Legal document registry', '/api/legal/current', validLegalDocuments, 'Invalid legal document registry'),
    apiCheck(
      'Public professional directory',
      '/api/public/professionals?page=1&limit=1',
      (data) =>
        data?.page === 1 && typeof data.hasMore === 'boolean' && Array.isArray(data.items) && data.items.length <= 1,
      'Invalid public professional directory response',
    ),
  ];
}

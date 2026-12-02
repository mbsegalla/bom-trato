import type { Metadata, MetadataRoute } from 'next';

import { marketingSegmentHref, marketingSegments } from '../data/marketingSegments.data';

const MAX_SITEMAP_URLS = 50000;
const PROFESSIONALS_PAGE_SIZE = 100;

const privatePaths = [
  '/api/',
  '/dashboard',
  '/customers',
  '/leads',
  '/services-catalog',
  '/products-catalog',
  '/quotes',
  '/work-orders',
  '/recurring-services',
  '/schedule',
  '/receivables',
  '/pagar',
  '/mercado-pago/',
  '/settings',
  '/onboarding',
  '/billing/return',
  '/organization-invitations',
];

export function publicRobots(isPreview: boolean, filtered = false): NonNullable<Metadata['robots']> {
  return {
    index: !isPreview && !filtered,
    follow: !isPreview,
  };
}

export function buildPublicRobots(siteUrl: URL, isPreview: boolean): MetadataRoute.Robots {
  return {
    // Keep public URLs crawlable so crawlers can read their noindex metadata in preview.
    // Robots directives are not an access-control boundary.
    rules: { userAgent: '*', allow: '/', disallow: privatePaths },
    ...(isPreview ? {} : { sitemap: new URL('/sitemap.xml', siteUrl).toString(), host: siteUrl.origin }),
  };
}

interface DirectoryPage {
  items: { slug: string }[];
  hasMore: boolean;
}

type ListProfessionals = (params: { page: number; limit: number }) => Promise<DirectoryPage>;

export async function buildPublicSitemap(
  siteUrl: URL,
  isPreview: boolean,
  listProfessionals: ListProfessionals,
): Promise<MetadataRoute.Sitemap> {
  if (isPreview) return [];

  const staticPages: MetadataRoute.Sitemap = [
    { url: new URL('/', siteUrl).toString(), changeFrequency: 'weekly', priority: 1 },
    { url: new URL('/solucoes', siteUrl).toString(), changeFrequency: 'weekly', priority: 0.8 },
    ...marketingSegments.map(({ slug }) => ({
      url: new URL(marketingSegmentHref(slug), siteUrl).toString(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    { url: new URL('/profissionais', siteUrl).toString(), changeFrequency: 'daily', priority: 0.9 },
    { url: new URL('/termos', siteUrl).toString(), changeFrequency: 'monthly', priority: 0.2 },
    { url: new URL('/privacidade', siteUrl).toString(), changeFrequency: 'monthly', priority: 0.2 },
  ];

  const slugs = new Set<string>();
  const profileLimit = MAX_SITEMAP_URLS - staticPages.length;
  const maxPages = Math.ceil(profileLimit / PROFESSIONALS_PAGE_SIZE);

  try {
    for (let page = 1; page <= maxPages && slugs.size < profileLimit; page += 1) {
      const result = await listProfessionals({ page, limit: PROFESSIONALS_PAGE_SIZE });
      const previousSize = slugs.size;

      for (const { slug } of result.items) {
        if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 120) slugs.add(slug);
        if (slugs.size === profileLimit) break;
      }

      if (!result.hasMore || result.items.length === 0 || previousSize === slugs.size) break;
    }

    return [
      ...staticPages,
      ...Array.from(slugs, (slug) => ({
        url: new URL(`/profissionais/${slug}`, siteUrl).toString(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticPages;
  }
}

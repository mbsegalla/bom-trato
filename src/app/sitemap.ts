import type { MetadataRoute } from 'next';

import { siteConfig } from '@/config/site.config';
import { legalIdentity } from '@/modules/legal/data/legal.data';
import { buildPublicSitemap } from '@/modules/marketing/helpers/publicSeo.helper';
import { getPublicProfessionals } from '@/modules/publicProfiles/services/publicDirectory.service';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildPublicSitemap(siteConfig.url, legalIdentity.isPreview, getPublicProfessionals);
}

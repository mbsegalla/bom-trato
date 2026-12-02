import type { MetadataRoute } from 'next';

import { siteConfig } from '@/config/site.config';
import { legalIdentity } from '@/modules/legal/data/legal.data';
import { buildPublicRobots } from '@/modules/marketing/helpers/publicSeo.helper';

export default function robots(): MetadataRoute.Robots {
  return buildPublicRobots(siteConfig.url, legalIdentity.isPreview);
}

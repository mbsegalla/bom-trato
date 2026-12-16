import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { marketingSegmentHref, marketingSegments } from '../data/marketingSegments.data';
import { buildPublicRobots, buildPublicSitemap, publicRobots } from './publicSeo.helper';

const siteUrl = new URL('https://example.invalid');

describe('public SEO publication policy', () => {
  it('allows indexing only for published, unfiltered pages', () => {
    assert.deepEqual(publicRobots(false), { index: true, follow: true });
    assert.deepEqual(publicRobots(false, true), { index: false, follow: true });
    assert.deepEqual(publicRobots(true), { index: false, follow: false });
    assert.deepEqual(publicRobots(true, true), { index: false, follow: false });
  });

  it('does not advertise a sitemap or query the directory in preview', async () => {
    const robots = buildPublicRobots(siteUrl, true);
    assert.equal(robots.sitemap, undefined);
    assert.equal(robots.host, undefined);
    const pages = await buildPublicSitemap(siteUrl, true, async () => {
      assert.fail('Preview must not query the public directory.');
    });
    assert.deepEqual(pages, []);
  });

  it('includes every segment and published professional once in live mode', async () => {
    const calls: number[] = [];
    const pages = await buildPublicSitemap(siteUrl, false, async ({ page, limit }) => {
      assert.equal(limit, 100);
      calls.push(page);
      return page === 1
        ? { items: [{ slug: 'first-professional' }], hasMore: true }
        : {
            items: [{ slug: 'first-professional' }, { slug: 'second-professional' }, { slug: '../invalid' }],
            hasMore: false,
          };
    });

    const urls = pages.map(({ url }) => url);
    assert.deepEqual(calls, [1, 2]);
    assert.equal(new Set(urls).size, urls.length);
    assert.ok(urls.includes(new URL('/solucoes', siteUrl).toString()));
    assert.ok(
      marketingSegments.every(({ slug }) => urls.includes(new URL(marketingSegmentHref(slug), siteUrl).toString())),
    );
    assert.ok(urls.includes(new URL('/profissionais/first-professional', siteUrl).toString()));
    assert.ok(urls.includes(new URL('/profissionais/second-professional', siteUrl).toString()));
    assert.ok(!urls.includes(new URL('/profissionais/../invalid', siteUrl).toString()));
    assert.equal(buildPublicRobots(siteUrl, false).sitemap, new URL('/sitemap.xml', siteUrl).toString());
  });

  it('stops on repeated pages and preserves static marketing URLs when the directory is unavailable', async () => {
    let calls = 0;
    const repeated = await buildPublicSitemap(siteUrl, false, async () => {
      calls += 1;
      return { items: [{ slug: 'same-profile' }], hasMore: true };
    });
    assert.equal(calls, 2);
    assert.equal(repeated.filter(({ url }) => url.endsWith('/same-profile')).length, 1);

    const fallback = await buildPublicSitemap(siteUrl, false, async () => {
      throw new Error('Fixture unavailable');
    });
    assert.equal(fallback.length, marketingSegments.length + 5);
    assert.ok(fallback.every(({ url }) => new URL(url).origin === siteUrl.origin));
  });
});

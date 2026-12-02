import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findMarketingSegment, marketingSegmentHref, marketingSegments } from './marketingSegments.data';

describe('marketing segments', () => {
  it('provides distinct, addressable content for each supported service segment', () => {
    assert.equal(marketingSegments.length, 4);
    for (const key of ['slug', 'title', 'headline', 'description'] as const) {
      assert.equal(new Set(marketingSegments.map((segment) => segment[key])).size, marketingSegments.length);
    }

    for (const segment of marketingSegments) {
      assert.match(segment.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.equal(findMarketingSegment(segment.slug), segment);
      assert.equal(marketingSegmentHref(segment.slug), '/solucoes/' + segment.slug);
      assert.ok(segment.steps.length >= 3);
      assert.ok(segment.questions.length >= 2);
      assert.ok(segment.steps.every((step) => step.title.trim() && step.description.trim()));
    }

    assert.equal(findMarketingSegment('unknown-segment'), undefined);
  });
});

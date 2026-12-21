import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  findMarketingSegment,
  marketingCategories,
  marketingCategoryHref,
  marketingSegmentHref,
  marketingSegments,
} from './marketingSegments.data';

describe('marketing segments', () => {
  it('groups solutions into distinct areas without requiring a listed profession', () => {
    const ids = new Set<string>(marketingCategories.map((category) => category.id));

    assert.equal(ids.size, marketingCategories.length);
    assert.ok(marketingSegments.every((segment) => ids.has(segment.categoryId)));
    assert.ok(
      marketingCategories.every(
        (category) =>
          category.id === 'outros-servicos' || marketingSegments.some((segment) => segment.categoryId === category.id),
      ),
    );
    assert.ok(marketingCategories.some((category) => category.id === 'outros-servicos'));
    for (const category of marketingCategories) {
      assert.match(category.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.equal(marketingCategoryHref(category.id), '/solucoes#area-' + category.id);
      assert.ok(category.examples.trim() && category.description.trim());
    }
  });

  it('keeps specialized health and fitness functionality out of marketing promises', () => {
    const nutrition = findMarketingSegment('nutricionistas');
    const fitness = findMarketingSegment('personal-trainers');

    assert.ok(nutrition);
    assert.ok(fitness);
    assert.match(nutrition.questions.map((question) => question.answer).join(' '), /não oferece anamnese, prontuário/);
    assert.match(fitness.questions.map((question) => question.answer).join(' '), /não possui módulo de prescrição/);
  });

  it('provides distinct, addressable content for each supported service segment', () => {
    for (const slug of [
      'eletricistas',
      'encanadores',
      'tecnicos-de-manutencao',
      'limpeza-e-conservacao',
      'fotografos',
      'personal-trainers',
      'beleza-e-cuidados-pessoais',
      'consultores',
      'professores-particulares',
      'nutricionistas',
    ]) {
      assert.ok(findMarketingSegment(slug));
    }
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

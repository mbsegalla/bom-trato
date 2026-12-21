import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { marketingFaqCategories, marketingFaqs, marketingNavigation, marketingTrial } from './marketing.data';

describe('marketing content', () => {
  it('groups every FAQ into a unique, visible category', () => {
    const ids = new Set<string>(marketingFaqCategories.map((category) => category.id));

    assert.equal(ids.size, marketingFaqCategories.length);
    assert.equal(new Set(marketingFaqs.map((faq) => faq.question)).size, marketingFaqs.length);
    assert.ok(marketingFaqs.every((faq) => ids.has(faq.category)));
    assert.ok(marketingFaqCategories.every((category) => marketingFaqs.some((faq) => faq.category === category.id)));
  });

  it('makes the broad solutions directory available from the main navigation', () => {
    assert.ok(marketingNavigation.some((item) => item.href === '/solucoes'));
    assert.ok(marketingFaqs.some((faq) => faq.question.includes('Minha profissão não aparece')));
  });

  it('preserves the free trial offer and registration destination', () => {
    assert.equal(marketingTrial.durationDays, 14);
    assert.equal(marketingTrial.automationLimit, 50);
    assert.equal(marketingTrial.href, '/register');
    assert.ok(marketingTrial.benefits.includes('Sem cobrança automática'));
  });
});

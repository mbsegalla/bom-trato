import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  createQuoteFormSchema,
  customQuoteItemFormSchema,
  productQuoteItemFormSchema,
  publicQuoteItemSchema,
  quoteItemSchema,
  publicQuoteChangeRequestFormSchema,
  quoteShareTokenSchema,
} from './quote.schema';

const input = {
  customerId: '11111111-1111-4111-8111-111111111111',
  title: ' Revisao ',
  notes: '',
  validUntil: '',
  paymentCondition: 'DOWN_PAYMENT_AND_BALANCE',
  downPaymentPercentage: '25',
};

describe('quote forms', () => {
  it('requires a valid percentage for down payment and normalizes optional dates and notes', () => {
    assert.deepEqual(createQuoteFormSchema.parse(input), {
      ...input,
      title: 'Revisao',
      notes: null,
      validUntil: null,
      downPaymentPercentage: 25,
    });

    for (const downPaymentPercentage of ['', '0', '100', '1.5'])
      assert.equal(createQuoteFormSchema.safeParse({ ...input, downPaymentPercentage }).success, false);
  });

  it('rejects an expired validity and transforms item quantity and amount', () => {
    assert.equal(createQuoteFormSchema.safeParse({ ...input, validUntil: '2000-01-01' }).success, false);
    assert.deepEqual(
      customQuoteItemFormSchema.parse({
        name: 'Servico',
        description: '',
        unit: 'SERVICE',
        quantity: '1,125',
        unitAmountInCents: '10,01',
      }),
      {
        name: 'Servico',
        description: null,
        unit: 'SERVICE',
        quantity: '1.125',
        unitAmountInCents: 1001,
      },
    );
  });

  it('accepts product quantities and retains internal costs only in authenticated items', () => {
    const catalogProductId = '22222222-2222-4222-8222-222222222222';
    assert.deepEqual(productQuoteItemFormSchema.parse({ catalogProductId, quantity: '2,500' }), {
      catalogProductId,
      quantity: '2.500',
    });
    assert.equal(productQuoteItemFormSchema.safeParse({ catalogProductId, quantity: '0' }).success, false);

    const item = {
      id: input.customerId,
      catalogServiceId: null,
      catalogProductId,
      unitCostInCents: 125,
      name: 'Cabo',
      description: null,
      unit: 'METER',
      quantityInThousandths: 2500,
      unitAmountInCents: 250,
      totalInCents: 625,
      position: 0,
    };

    assert.equal(quoteItemSchema.parse(item).unitCostInCents, 125);
    const publicItem = publicQuoteItemSchema.parse(item);
    assert.equal('unitCostInCents' in publicItem, false);
    assert.equal('catalogProductId' in publicItem, false);
  });

  it('requires a private token and meaningful change request', () => {
    assert.equal(quoteShareTokenSchema.safeParse('a'.repeat(64)).success, true);
    assert.equal(quoteShareTokenSchema.safeParse('not-a-token').success, false);
    assert.equal(publicQuoteChangeRequestFormSchema.safeParse({ message: 'abc' }).success, false);
    assert.equal(publicQuoteChangeRequestFormSchema.parse({ message: ' Alterar data ' }).message, 'Alterar data');
  });
});

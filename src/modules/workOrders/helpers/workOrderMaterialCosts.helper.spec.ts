import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { WorkOrderItem } from '../types/workOrder.types';
import { calculateMaterialCosts } from './workOrderMaterialCosts.helper';

const item: WorkOrderItem = {
  id: 'item',
  sourceQuoteItemId: 'quote-item',
  name: 'Cable',
  description: null,
  unit: 'METER',
  quantityInThousandths: 2500,
  unitAmountInCents: 250,
  totalInCents: 625,
  position: 0,
  unitCostInCents: 125,
};

describe('work order material costs', () => {
  it('rounds fractional cost per line and excludes unknown costs', () => {
    const result = calculateMaterialCosts([
      item,
      { ...item, unitCostInCents: null },
      { ...item, unitCostInCents: undefined },
    ]);

    assert.equal(result.costInCents, 313);
    assert.equal(result.revenueInCents, 625);
    assert.equal(result.contributionInCents, 312);
    assert.equal(result.margin, 312 / 625);
    assert.equal(result.knownCount, 1);
    assert.equal(result.unknownCount, 2);
  });

  it('distinguishes free materials, negative contribution and zero revenue', () => {
    assert.equal(calculateMaterialCosts([{ ...item, unitCostInCents: 0 }]).margin, 1);
    assert.equal(calculateMaterialCosts([{ ...item, unitCostInCents: 500 }]).contributionInCents, -625);
    assert.equal(calculateMaterialCosts([{ ...item, totalInCents: 0 }]).margin, null);
    assert.equal(calculateMaterialCosts([]).knownCount, 0);
  });
});

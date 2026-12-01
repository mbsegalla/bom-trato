import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { InventoryOverviewItem } from '../schemas/inventoryOverview.schema';
import { formatContributionMargin, formatInventoryCents, getInventoryOverviewStatus } from './inventoryOverview.helper';

describe('inventory overview', () => {
  it('formats large integer-cent values without floating-point precision loss', () => {
    assert.equal(formatInventoryCents('9007199254740993'), 'R$\u00a090.071.992.547.409,93');
    assert.equal(formatInventoryCents('-312'), '-R$\u00a03,12');
    assert.equal(formatInventoryCents('0'), 'R$\u00a00,00');
  });

  it('rounds contribution margins and handles negative or missing revenue', () => {
    assert.equal(formatContributionMargin('625', '312'), '49,92%');
    assert.equal(formatContributionMargin('100', '-25'), '-25,00%');
    assert.equal(formatContributionMargin('0', '0'), '—');
    assert.equal(formatContributionMargin('3', '1'), '33,33%');
  });

  it('distinguishes unavailable, untracked and archived products', () => {
    const item: InventoryOverviewItem = {
      productId: 'product',
      name: 'Material',
      sku: null,
      unit: 'METER',
      enabled: true,
      archived: false,
      balanceInThousandths: 1000,
      minimumInThousandths: 1000,
    };

    assert.equal(getInventoryOverviewStatus(item), 'Reposição necessária');
    assert.equal(getInventoryOverviewStatus({ ...item, balanceInThousandths: 0 }), 'Sem estoque');
    assert.equal(getInventoryOverviewStatus({ ...item, balanceInThousandths: 1001 }), 'Disponível');
    assert.equal(getInventoryOverviewStatus({ ...item, enabled: false }), 'Sem controle');
    assert.equal(getInventoryOverviewStatus({ ...item, archived: true }), 'Arquivado');
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseInventoryQuantity } from './inventoryQuantity.helper';

describe('inventory quantities', () => {
  it('parses exact thousandths and zero', () => {
    assert.equal(parseInventoryQuantity('2,125'), 2125);
    assert.equal(parseInventoryQuantity('0'), 0);
    assert.equal(parseInventoryQuantity('2147483.647'), 2147483647);
  });

  it('rejects invalid and overflowing quantities', () => {
    for (const value of ['', '-1', '1e3', '1.2345', '2147483.648', '1,2.3']) {
      assert.equal(parseInventoryQuantity(value), null);
    }
  });
});

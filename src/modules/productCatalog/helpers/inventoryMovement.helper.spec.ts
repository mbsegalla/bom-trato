import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { InventoryMovement } from '../schemas/productInventory.schema';
import { canReverseMovement } from './inventoryMovement.helper';

const movement: InventoryMovement = {
  id: 'movement',
  actorId: 'actor',
  productId: 'product',
  requestId: 'request',
  deltaInThousandths: 1000,
  balanceInThousandths: 1000,
  reason: 'Initial stock',
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

describe('inventory movement reversal eligibility', () => {
  it('allows manual movements and blocks automatic or already reversed movements', () => {
    assert.equal(canReverseMovement(movement, [], false), true);
    assert.equal(canReverseMovement({ ...movement, workOrderId: 'order' }, [], false), false);
    assert.equal(canReverseMovement({ ...movement, reversalOfId: 'original' }, [], false), false);
    assert.equal(canReverseMovement({ ...movement, isReversed: true }, [], false), false);
    assert.equal(canReverseMovement(movement, [{ ...movement, reversalOfId: movement.id }], false), false);
  });

  it('blocks a reversal that increases archived stock', () => {
    assert.equal(canReverseMovement(movement, [], true), true);
    assert.equal(canReverseMovement({ ...movement, deltaInThousandths: -1000 }, [], true), false);
  });
});

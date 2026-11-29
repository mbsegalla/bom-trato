import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getProductMargin } from './productMargin.helper';

test('calculates gross margin over sale price and handles zero and loss', () => {
  assert.equal(getProductMargin(8000, 5000), 37.5);
  assert.equal(getProductMargin(100, 150), -50);
  assert.equal(getProductMargin(100, 0), 100);
  assert.equal(getProductMargin(0, 100), null);
});

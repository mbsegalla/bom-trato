import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  canAdvanceDirectoryPage,
  directoryStates,
  hasDirectoryFilters,
  parsePublicDirectoryQuery,
  publicDirectoryHref,
} from './publicDirectoryQuery.helper';

describe('public directory query', () => {
  it('normalizes and preserves search and location filters across pagination', () => {
    const query = parsePublicDirectoryQuery({
      search: ' Instalação & reparo ',
      city: ' Uberlândia ',
      state: ' mg ',
      page: '2',
    });

    assert.deepEqual(query, { search: 'Instalação & reparo', city: 'Uberlândia', state: 'MG', page: 2 });
    assert.equal(hasDirectoryFilters(query), true);
    const url = new URL(publicDirectoryHref({ ...query, page: 3 }), 'https://example.invalid');
    assert.equal(url.searchParams.get('search'), query.search);
    assert.equal(url.searchParams.get('city'), query.city);
    assert.equal(url.searchParams.get('state'), 'MG');
    assert.equal(url.searchParams.get('page'), '3');
  });

  it('respects API filter and page constraints and rejects ambiguous parameter arrays', () => {
    const query = parsePublicDirectoryQuery({
      search: 'a'.repeat(101),
      city: ['a', 'b'],
      state: 'invalid',
      page: '10001',
    });
    assert.equal(query.search.length, 100);
    assert.equal(query.city, '');
    assert.equal(query.state, '');
    assert.equal(query.page, 10000);
    assert.equal(canAdvanceDirectoryPage(query, true), false);

    for (const page of ['0', '-1', '1.5', 'Infinity', 'NaN']) {
      assert.equal(parsePublicDirectoryQuery({ page }).page, 1);
    }

    assert.equal(parsePublicDirectoryQuery({ page: ['2', '3'] }).page, 1);
  });

  it('uses the canonical path for a cleared search and keeps all federative units available', () => {
    const query = parsePublicDirectoryQuery({});
    assert.equal(hasDirectoryFilters(query), false);
    assert.equal(publicDirectoryHref(query), '/profissionais');
    assert.equal(canAdvanceDirectoryPage(query, false), false);
    assert.equal(canAdvanceDirectoryPage(query, true), true);
    assert.equal(new Set(directoryStates).size, 27);
    assert.ok(directoryStates.includes('DF'));
  });
});

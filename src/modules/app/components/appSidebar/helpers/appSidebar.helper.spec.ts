import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  appNavigation,
  appNavigationGroups,
  getAppPageName,
  getOrganizationRoleLabel,
  getUserInitials,
  isNavigationActive,
} from './appSidebar.helper';

describe('application sidebar helpers', () => {
  it('uses distinct internal paths for navigation and exposes operational modules', () => {
    const paths = appNavigation.map((item) => item.href);

    assert.equal(new Set(paths).size, paths.length);
    assert.ok(paths.every((path) => path.startsWith('/') && !path.startsWith('//')));
    assert.ok(paths.includes('/customers'));
    assert.ok(paths.includes('/recurring-services'));
    assert.ok(paths.includes('/receivables'));
  });

  it('keeps grouped links unique and resolves nested routes without prefix collisions', () => {
    assert.equal(
      appNavigationGroups.flatMap((group) => group.items.map((item) => item.href)).length,
      appNavigation.length,
    );
    assert.equal(getAppPageName('/products-catalog/inventory'), 'Visão de estoque');
    assert.equal(getAppPageName('/products-catalog/example'), 'Catálogo de produtos');
    assert.equal(getAppPageName('/recurring-services'), 'Serviços recorrentes');
    assert.equal(getAppPageName('/settings/billing/return'), 'Faturamento');
    assert.equal(getAppPageName('/unknown'), 'Bom Trato');
    assert.equal(isNavigationActive('/quotes/example', '/quotes'), true);
    assert.equal(isNavigationActive('/quotes-other', '/quotes'), false);
  });

  it('distinguishes organization owners and members', () => {
    assert.equal(getOrganizationRoleLabel('OWNER'), 'Administrador');
    assert.equal(getOrganizationRoleLabel('MEMBER'), 'Membro');
  });

  it('normalizes initials without depending on extra spaces or a second name', () => {
    assert.equal(getUserInitials('  maria   silva  '), 'MS');
    assert.equal(getUserInitials('áurea'), 'Á');
    assert.equal(getUserInitials(''), '');
    assert.equal(getUserInitials('João da Silva'), 'JD');
  });
});

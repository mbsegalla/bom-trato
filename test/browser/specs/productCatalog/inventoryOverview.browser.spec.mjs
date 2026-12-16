import { expect, success, test } from '../../support/api.fixture.mjs';
import {
  date,
  installAuthenticatedApp,
  organizationId,
  organizationRoute,
} from '../../support/authenticatedApp.fixture.mjs';

const route = organizationRoute(organizationId, 'inventory/overview');

test('shows global inventory and historical material results and filters replenishment', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);

  const item = {
    productId: '88888888-8888-4888-8888-888888888888',
    name: 'Fixture material',
    sku: 'FIXTURE',
    unit: 'METER',
    enabled: true,
    archived: false,
    balanceInThousandths: 500,
    minimumInThousandths: 1000,
  };
  const summary = {
    tracked: 1,
    replenishment: 1,
    outOfStock: 0,
    untracked: 0,
    archived: 0,
    currentCostInCents: '500',
  };
  const profitability = {
    from: date,
    to: date,
    completedOrders: 2,
    knownItems: 1,
    unknownItems: 1,
    salesInCents: '625',
    costInCents: '313',
    contributionInCents: '312',
  };

  let unavailable = true;
  api.respond('GET', route, ({ query }) =>
    unavailable
      ? { status: 503, json: { success: false } }
      : success({
          summary,
          profitability,
          items: query.filter === 'UNTRACKED' ? [] : [item],
          page: 1,
          hasMore: false,
        }),
  );

  await page.goto('/products-catalog/inventory');

  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Visão de estoque' })).toBeVisible();
  await expect(main.getByRole('alert')).toContainText('Não foi possível carregar a visão de estoque.');
  await expect(main.getByRole('button', { name: 'Atualizar', exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Tentar novamente', exact: true })).toHaveCount(1);

  unavailable = false;
  await main.getByRole('button', { name: 'Tentar novamente', exact: true }).click();
  await expect(main.getByRole('button', { name: 'Atualizar', exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Tentar novamente', exact: true })).toHaveCount(0);
  await expect(main.getByRole('link', { name: 'Fixture material' })).toHaveAttribute(
    'href',
    '/products-catalog/' + item.productId,
  );
  await expect(main.getByText('49,92%', { exact: true })).toBeVisible();
  await expect(main.getByRole('cell', { name: 'Reposição necessária' })).toBeVisible();

  const table = main.getByRole('region', { name: 'Tabela de estoque' }).getByRole('table', { name: 'Estoque' });

  await expect(table.getByRole('columnheader', { name: 'Saldo' })).toHaveAttribute('scope', 'col');

  const filters = main.getByRole('group', { name: 'Filtros de estoque' });

  await filters.getByRole('button', { name: 'Reposição necessária' }).click();
  await expect(main.getByRole('link', { name: 'Fixture material' })).toBeVisible();
  await filters.getByRole('button', { name: 'Sem controle' }).click();
  await expect(main.getByText('Nenhum produto encontrado para este filtro.')).toBeVisible();
  await expect(main.getByText('49,92%', { exact: true })).toBeVisible();
  expect(api.calls.filter((call) => call.path === route).map((call) => call.query.filter)).toEqual([
    'ALL',
    'ALL',
    'REPLENISH',
    'UNTRACKED',
  ]);
});

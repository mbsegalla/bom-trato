import { expect, success, test } from '../../support/api.fixture.mjs';
import {
  date,
  installAuthenticatedApp,
  organizationId,
  organizationRoute,
} from '../../support/authenticatedApp.fixture.mjs';

const route = organizationRoute(organizationId, 'products');

test('keeps a single product creation action in empty and populated catalog states', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);

  let items = [];
  api.respond('GET', route, () => success({ items, page: 1, hasMore: false }));

  await page.goto('/products-catalog');

  const main = page.getByRole('main');
  const create = main.getByRole('button', { name: 'Novo produto', exact: true });

  await expect(main.getByRole('heading', { name: 'Seu catálogo ainda está vazio' })).toBeVisible();
  await expect(create).toHaveCount(1);
  await expect(main.getByRole('button', { name: 'Cadastrar produto', exact: true })).toHaveCount(0);
  await expect(main.getByRole('link', { name: 'Visão de estoque', exact: true })).toHaveAttribute(
    'href',
    '/products-catalog/inventory',
  );

  await create.click();
  const dialog = page.getByRole('dialog', { name: 'Novo produto', exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(dialog).toHaveCount(0);

  items = [
    {
      id: '88888888-8888-4888-8888-888888888888',
      organizationId,
      name: 'Fixture material',
      description: null,
      sku: null,
      unit: 'METER',
      amountInCents: 1000,
      costAmountInCents: 500,
      currency: 'brl',
      archivedAt: null,
      createdAt: date,
      updatedAt: date,
    },
  ];

  await page.reload();

  await expect(main.getByRole('link', { name: 'Fixture material', exact: true })).toBeVisible();
  await expect(create).toHaveCount(1);
  await expect(main.getByRole('heading', { name: 'Seu catálogo ainda está vazio' })).toHaveCount(0);
});

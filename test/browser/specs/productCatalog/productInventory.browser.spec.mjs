import { expect, success, test } from '../../support/api.fixture.mjs';
import {
  date,
  installAuthenticatedApp,
  organizationId,
  organizationRoute,
  userId,
} from '../../support/authenticatedApp.fixture.mjs';

const productId = '88888888-8888-4888-8888-888888888888';
const workOrderId = '66666666-6666-4666-8666-666666666666';
const productRoute = organizationRoute(organizationId, 'products/' + productId);
const inventoryRoute = productRoute + '/inventory';
const movementId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

test('shows linked consumption and retries a manual reversal without changing its request ID', async ({
  page,
  api,
}) => {
  await installAuthenticatedApp(page, api);

  const product = {
    id: productId,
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
  };
  let stock = {
    productId,
    enabled: true,
    balanceInThousandths: 3000,
    minimumInThousandths: 1000,
  };
  const original = {
    id: movementId,
    productId,
    actorId: userId,
    requestId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    deltaInThousandths: 1000,
    balanceInThousandths: 4000,
    reason: 'Manual entry',
    workOrderId: null,
    reversalOfId: null,
    isReversed: false,
    createdAt: date,
  };
  const consumption = {
    ...original,
    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    requestId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    deltaInThousandths: -1000,
    balanceInThousandths: 3000,
    reason: 'Material consumption',
    workOrderId,
  };
  let history = [consumption, original];
  let attempts = 0;

  api.respond('GET', productRoute, () => success(product));
  api.respond('PATCH', productRoute, () => ({
    status: 409,
    json: { success: false, error: { code: 'CATALOG_PRODUCT_UNIT_LOCKED' } },
  }));
  api.respond('GET', inventoryRoute, () => success(stock));
  api.respond('GET', inventoryRoute + '/movements', () => success({ items: history, page: 1, hasMore: false }));
  const reverseRoute = inventoryRoute + '/movements/' + movementId + '/reverse';

  api.respond('POST', reverseRoute, ({ body }) => {
    attempts++;

    if (attempts === 1) {
      return { status: 503, json: { success: false } };
    }

    const reversal = {
      ...original,
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      requestId: body.requestId,
      reason: body.reason,
      deltaInThousandths: -1000,
      balanceInThousandths: 2000,
      reversalOfId: original.id,
    };

    stock = { ...stock, balanceInThousandths: 2000 };
    history = [reversal, consumption, { ...original, isReversed: true }];

    return success(reversal);
  });

  await page.goto('/products-catalog/' + productId);
  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Estoque', exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Ordem de serviço', exact: true })).toHaveAttribute(
    'href',
    '/work-orders/' + workOrderId,
  );
  const reverse = main.getByRole('button', { name: 'Estornar', exact: true });

  await expect(reverse).toHaveCount(1);
  await reverse.click();
  await main.getByLabel('Justificativa do estorno', { exact: true }).fill('Correct stock');
  await main.getByRole('button', { name: 'Confirmar estorno' }).click();

  await expect(main.getByText('Não foi possível realizar a operação de estoque. Tente novamente.')).toBeVisible();
  await main.getByRole('button', { name: 'Confirmar estorno' }).click();

  await expect(main.getByText('Estornada', { exact: true })).toBeVisible();
  await expect(main.getByText('Estorno de movimentação anterior', { exact: true })).toBeVisible();
  await expect(reverse).toHaveCount(0);

  const writes = api.calls.filter((call) => call.method === 'POST' && call.path === reverseRoute);

  expect(writes).toHaveLength(2);
  expect(writes[1].body).toEqual(writes[0].body);
  expect(writes[0].body.reason).toBe('Correct stock');
  expect(writes[0].headers['x-csrf-token']).toBe('fixture-csrf');

  await main.getByRole('button', { name: 'Editar', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'Editar produto' });
  await form.getByLabel('Unidade *', { exact: true }).click();
  await page.getByRole('option', { name: 'Pacote', exact: true }).click();
  await form.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(form.getByRole('alert')).toHaveText(
    'A unidade não pode ser alterada após o produto ser utilizado em orçamento ou ter estoque configurado.',
  );
  expect(api.calls.find((call) => call.method === 'PATCH' && call.path === productRoute).body.unit).toBe('PACKAGE');
});

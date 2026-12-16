import { expect, success, test } from '../../support/api.fixture.mjs';
import {
  date,
  installAuthenticatedApp,
  organizationId,
  organizationRoute,
} from '../../support/authenticatedApp.fixture.mjs';
import { installQuoteDetails, quoteDetails, quoteRoute } from '../../support/operationalDetails.fixture.mjs';
import { quoteId } from '../../support/operationalRecords.fixture.mjs';

test('validates discounts, saves a versioned draft and displays the exact deposit and balance', async ({
  page,
  api,
}) => {
  await installAuthenticatedApp(page, api);
  let current = quoteDetails();

  installQuoteDetails(api, () => current);
  api.respond('PATCH', quoteRoute, ({ body }) => {
    current = { ...current, ...body, version: 2, totalInCents: current.subtotalInCents - body.discountInCents };

    return success(current);
  });

  await page.goto('/quotes/' + quoteId);

  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Fixture quote', exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Editar', exact: true }).click();

  const form = main.locator('form').filter({ has: page.locator('#edit-quote-title') });
  const discount = form.getByLabel('Desconto', { exact: true });
  const submit = form.getByRole('button', { name: 'Salvar alterações', exact: true });

  await discount.fill('999,99');
  await submit.click();
  await expect(form.getByText('O desconto não pode ser maior que o subtotal.', { exact: true })).toBeVisible();
  expect(api.calls.filter((call) => call.method === 'PATCH' && call.path === quoteRoute)).toHaveLength(0);

  await form.getByLabel('Título *', { exact: true }).fill('  Updated quote  ');
  await discount.fill('5,50');
  await form.getByLabel('Condição de pagamento').selectOption('DOWN_PAYMENT_AND_BALANCE');
  await form.getByLabel('Entrada', { exact: true }).fill('25');
  await submit.click();

  await expect(form).toBeHidden();
  await expect(main.getByRole('heading', { name: 'Updated quote', exact: true })).toBeVisible();

  const summary = main
    .getByRole('complementary')
    .filter({ has: page.getByRole('heading', { name: 'Resumo', exact: true }) });

  await expect(summary.getByText('Entrada (25%)', { exact: true })).toBeVisible();
  await expect(summary.getByText(/R\$\s*30,00/)).toBeVisible();
  await expect(summary.getByText(/R\$\s*90,00/)).toBeVisible();

  const writes = api.calls.filter((call) => call.method === 'PATCH' && call.path === quoteRoute);

  expect(writes).toHaveLength(1);
  expect(writes[0].body).toEqual({
    title: 'Updated quote',
    notes: null,
    validUntil: null,
    discountInCents: 550,
    paymentCondition: 'DOWN_PAYMENT_AND_BALANCE',
    downPaymentPercentage: 25,
    version: 1,
  });
  expect(writes[0].headers['x-csrf-token']).toBe('fixture-csrf');
});

test('requires confirmation before approval and stops offering draft or decision actions after success', async ({
  page,
  api,
}) => {
  await installAuthenticatedApp(page, api);
  let current = quoteDetails({ status: 'SENT', sentAt: date });

  installQuoteDetails(api, () => current);
  api.respond('POST', quoteRoute + '/approve', () => {
    current = { ...current, status: 'APPROVED', decidedAt: date, version: 2 };

    return success(current);
  });

  await page.goto('/quotes/' + quoteId);

  const main = page.getByRole('main');
  const approve = main.getByRole('button', { name: 'Registrar aprovação', exact: true });

  await approve.click();

  const confirmation = main.getByRole('alertdialog', { name: 'Registrar aprovação?' });

  await expect(confirmation).toHaveAccessibleDescription(/\S/);
  await expect(confirmation.getByRole('button', { name: 'Cancelar', exact: true })).toBeInViewport();
  await expect(confirmation.getByRole('button', { name: 'Registrar aprovação', exact: true })).toBeInViewport();
  await confirmation.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(confirmation).toBeHidden();
  expect(api.calls.filter((call) => call.path === quoteRoute + '/approve')).toHaveLength(0);

  await approve.click();
  await confirmation.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(confirmation).toBeHidden();
  expect(api.calls.filter((call) => call.path === quoteRoute + '/approve')).toHaveLength(0);

  await approve.click();
  await confirmation.getByRole('button', { name: 'Registrar aprovação', exact: true }).click();

  await expect(confirmation).toBeHidden();
  await expect(main.getByRole('button', { name: 'Ver ordem de serviço', exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Registrar aprovação', exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Registrar recusa', exact: true })).toHaveCount(0);
  await expect(main.getByText('Enviado → Aprovado', { exact: true })).toBeVisible();

  const writes = api.calls.filter((call) => call.path === quoteRoute + '/approve');

  expect(writes).toHaveLength(1);
  expect(writes[0].body).toEqual({ version: 1 });
});

test('does not permit approving or rejecting an expired proposal', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  const current = quoteDetails({ status: 'SENT', sentAt: date, validUntil: '2020-01-01T00:00:00Z' });

  installQuoteDetails(api, () => current);

  await page.goto('/quotes/' + quoteId);

  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Fixture quote', exact: true })).toBeVisible();
  await expect(main.getByText('Expirado', { exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Registrar aprovação', exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Registrar recusa', exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Editar', exact: true })).toHaveCount(0);
  expect(api.calls.filter((call) => call.method === 'POST' && call.path.startsWith(quoteRoute))).toHaveLength(0);
});

test('offers exactly one item creation action according to the draft contents', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  let current = quoteDetails({ items: [], subtotalInCents: 0, totalInCents: 0 });

  installQuoteDetails(api, () => current);
  api.respond('GET', organizationRoute(organizationId, 'services'), () =>
    success({ items: [], page: 1, hasMore: false }),
  );

  await page.goto('/quotes/' + quoteId);

  const main = page.getByRole('main');
  const firstItem = main.getByRole('button', { name: 'Adicionar primeiro item', exact: true });
  const addItem = main.getByRole('button', { name: 'Adicionar', exact: true });

  await expect(firstItem).toBeVisible();
  await expect(addItem).toHaveCount(0);
  await firstItem.click();
  const dialog = page.getByRole('dialog', { name: 'Adicionar item', exact: true });

  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(dialog).toHaveCount(0);

  current = quoteDetails();
  await page.reload();

  await expect(addItem).toBeVisible();
  await expect(firstItem).toHaveCount(0);

  current = quoteDetails({ status: 'SENT', sentAt: date });
  await page.reload();

  await expect(main.getByRole('button', { name: 'Registrar aprovação', exact: true })).toBeVisible();
  await expect(addItem).toHaveCount(0);
  await expect(firstItem).toHaveCount(0);
});

test('revises a customer request, keeps the original terms and resends the edited version', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  const changeRequest = { quoteVersion: 3, message: 'Ajustar o valor da instalação', requestedAt: date };
  const original = quoteDetails({ status: 'SENT', sentAt: date, version: 3, changeRequest });
  const url = 'https://web.example.invalid/quote-share#token=' + 'a'.repeat(64);
  let current = original;
  installQuoteDetails(api, () => current);
  api.respond('GET', quoteRoute + '/status-history', () =>
    success(
      current.version === 3
        ? []
        : [
            {
              id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
              quoteId,
              fromStatus: 'SENT',
              toStatus: 'DRAFT',
              actorId: null,
              createdAt: date,
              version: 4,
              previousProposal: { ...original, ...changeRequest },
            },
          ],
    ),
  );
  api.respond('POST', quoteRoute + '/revise', () => {
    current = { ...original, status: 'DRAFT', sentAt: null, version: 4 };
    return success(current);
  });
  api.respond('PATCH', quoteRoute, () => {
    current = { ...current, version: 5, discountInCents: 550, totalInCents: 12000 };
    return success({ ...current, changeRequest: undefined });
  });
  api.respond('POST', quoteRoute + '/send', () => {
    current = { ...current, status: 'SENT', version: 6, sentAt: date };
    return success({ ...current, changeRequest: undefined });
  });
  api.respond('POST', quoteRoute + '/share', () =>
    success({ id: quoteId, url, quoteVersion: 6, expiresAt: '2040-01-01T00:00:00Z' }),
  );

  await page.goto('/quotes/' + quoteId);
  const main = page.getByRole('main');
  const revise = main.getByRole('button', { name: 'Criar revisão', exact: true });

  await expect(main.getByText('Alteração solicitada', { exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: /Registrar aprovação|Registrar recusa|Gerar link/ })).toHaveCount(0);
  await revise.click();
  const dialog = main.getByRole('alertdialog', { name: 'Criar revisão do orçamento?' });
  await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click();
  expect(api.calls.filter((c) => c.path.endsWith('/revise'))).toHaveLength(0);

  await revise.click();
  await dialog.getByRole('button', { name: 'Criar revisão', exact: true }).click();
  await expect(main.getByRole('heading', { name: 'Revisão em andamento' })).toBeVisible();
  await main.getByRole('button', { name: 'Editar', exact: true }).click();
  const form = main.locator('form').filter({ has: page.locator('#edit-quote-title') });
  await form.getByLabel('Desconto', { exact: true }).fill('5,50');
  await form.getByRole('button', { name: 'Salvar alterações', exact: true }).click();
  await expect(form).toBeHidden();
  await expect(main.getByRole('heading', { name: 'Revisão em andamento' })).toBeVisible();
  await main.getByText(/Ver proposta da versão 3/).click();
  await expect(main.getByText('Total anterior', { exact: true })).toBeVisible();
  await expect(
    main
      .locator('details')
      .getByText(/R\$\s*125,50/)
      .first(),
  ).toBeVisible();

  // Keep the handoff inside this page. No real WhatsApp window or request is made.
  await page.evaluate(() => {
    window.open = () => ({
      location: {
        set href(value) {
          document.body.dataset.whatsapp = value;
        },
      },
      close() {},
    });
  });
  await main.getByRole('button', { name: 'Reenviar orçamento' }).click();
  await expect(main.getByRole('button', { name: 'Registrar aprovação', exact: true })).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-whatsapp', /wa\.me/);
  const message = new URL(await page.locator('body').getAttribute('data-whatsapp')).searchParams.get('text');
  expect(message).toContain(url);
  expect(message).toMatch(/R\$\s*120,00/);

  const writes = api.calls.filter((c) => c.path.startsWith(quoteRoute) && c.method !== 'GET');
  expect(writes.map((c) => [c.path.slice(quoteRoute.length), c.body.version])).toEqual([
    ['/revise', 3],
    ['', 4],
    ['/send', 5],
    ['/share', 6],
  ]);
});

test('retains a previous customer request when no proposal snapshot exists', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  const current = quoteDetails({
    status: 'CANCELED',
    version: 4,
    canceledAt: date,
    changeRequest: { quoteVersion: 3, message: 'Please change the date', requestedAt: date },
  });
  installQuoteDetails(api, () => current);

  await page.goto('/quotes/' + quoteId);
  const main = page.getByRole('main');
  await expect(main.getByText('Solicitação de alteração da versão 3')).toBeVisible();
  await expect(main.getByText('Please change the date')).toBeVisible();
  await expect(main.getByRole('button', { name: 'Criar revisão' })).toHaveCount(0);
});

test('blocks resending an expired revision until the validity is updated', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  const current = quoteDetails({
    version: 4,
    validUntil: '2000-01-01T00:00:00Z',
    changeRequest: { quoteVersion: 3, message: 'Please update the validity', requestedAt: date },
  });
  installQuoteDetails(api, () => current);

  await page.goto('/quotes/' + quoteId);
  const main = page.getByRole('main');
  await expect(main.getByText(/A validade anterior venceu/)).toBeVisible();
  await expect(main.getByRole('button', { name: 'Reenviar orçamento' })).toBeDisabled();
  await expect(main.getByRole('button', { name: 'Editar', exact: true })).toBeEnabled();
});

test('keeps a conflicting revision pending and never retries it silently', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  const current = quoteDetails({
    status: 'SENT',
    sentAt: date,
    changeRequest: { quoteVersion: 1, message: 'Change the scope', requestedAt: date },
  });
  installQuoteDetails(api, () => current);
  api.respond('POST', quoteRoute + '/revise', () => ({ status: 409, json: { success: false } }));

  await page.goto('/quotes/' + quoteId);
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Criar revisão' }).click();
  await main.getByRole('alertdialog').getByRole('button', { name: 'Criar revisão' }).click();
  await expect(main.getByRole('alert').filter({ hasText: 'Recarregue os dados' })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Editar', exact: true })).toHaveCount(0);
  expect(api.calls.filter((c) => c.path.endsWith('/revise'))).toHaveLength(1);
});

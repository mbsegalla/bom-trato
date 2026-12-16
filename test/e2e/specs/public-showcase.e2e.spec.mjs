import { randomUUID } from 'node:crypto';

import { apiOrigin, apiResponse, appOrigin, expect, test } from '../support/fullStack.fixture.mjs';
import { createOwner, password, register } from '../support/owner.fixture.mjs';

test('publishes a real showcase, finds it by location and receives a private quote request', async ({
  page,
  playwright,
}) => {
  const ownerClient = await playwright.request.newContext();
  const anonymous = await playwright.request.newContext();
  const marker = randomUUID();
  const slug = 'e2e-' + marker;
  const businessName = 'E2E Electrical ' + marker;
  const serviceName = 'Instalação ' + marker;
  const visitorName = 'E2E Public Visitor';
  const message = 'Solicitação sintética de instalação para teste de homologação.';
  const publicPath = '/api/public/professionals/' + slug;

  try {
    const email = await register(ownerClient);
    const { headers, organizationId } = await createOwner(ownerClient, email, businessName);
    const organizationRoot = apiOrigin + '/api/organizations/' + organizationId;
    const profilePath = organizationRoot + '/public-profile';

    await test.step('Publish selected catalog services through the real API', async () => {
      const address = await ownerClient.patch(organizationRoot + '/profile', {
        headers,
        data: { city: 'Uberlândia', state: 'MG', addressLine1: 'Private fixture address' },
      });
      expect(address.status()).toBe(200);

      const created = await ownerClient.post(organizationRoot + '/services', {
        headers,
        data: { name: serviceName, unit: 'SERVICE', amountInCents: 15000 },
      });
      expect(created.status()).toBe(201);
      const { data: service } = await created.json();

      const published = await ownerClient.patch(profilePath, {
        headers,
        data: {
          slug,
          headline: 'Serviços elétricos para homologação',
          description: 'Perfil sintético criado exclusivamente para a suíte integrada.',
          whatsappPhone: '34999991234',
          whatsappEnabled: true,
          published: true,
          serviceIds: [service.id],
        },
      });
      expect(published.status()).toBe(200);
      expect((await published.json()).data).toMatchObject({ slug, published: true, selectedServiceIds: [service.id] });

      const profile = await anonymous.get(apiOrigin + publicPath);
      expect(profile.status()).toBe(200);
      const { data } = await profile.json();

      expect(data).toMatchObject({
        slug,
        city: 'Uberlândia',
        state: 'MG',
        services: [{ id: service.id, name: serviceName }],
      });
      for (const field of ['organizationId', 'ownerId', 'whatsappPhone', 'addressLine1', 'document', 'email']) {
        expect(data).not.toHaveProperty(field);
      }
    });

    await test.step('Discover the published professional in the server-rendered directory', async () => {
      await page.goto('/profissionais');

      const search = page.getByRole('search', { name: 'Buscar profissionais' });
      await search.getByRole('searchbox', { name: 'Serviço ou profissional' }).fill('instalacao ' + marker);
      await search.getByLabel('Cidade', { exact: true }).fill('uberlandia');
      const state = search.getByRole('combobox', { name: 'Estado', exact: true });

      await expect(state).toBeVisible();
      await state.selectOption('MG');
      await expect(state).toHaveValue('MG');
      await search.getByRole('button', { name: 'Buscar', exact: true }).click();

      await expect(page).toHaveURL(
        (url) => url.pathname === '/profissionais' && url.searchParams.get('state') === 'MG',
      );
      await expect(state).toHaveValue('MG');

      const main = page.getByRole('main');
      const professional = main.getByRole('link', { name: businessName, exact: true });

      await expect(professional).toHaveAttribute('href', '/profissionais/' + slug);
      await professional.click();
      await expect(main.getByRole('heading', { level: 1, name: businessName, exact: true })).toBeVisible();
      await expect(main.getByRole('heading', { name: serviceName, exact: true })).toBeVisible();
      await expect(main.getByText('Novo no Bom Trato', { exact: true }).first()).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', appOrigin + '/profissionais/' + slug);
      await expect(main.getByText('Private fixture address', { exact: true })).toHaveCount(0);

      // Check only the local redirect; never follow it to a real WhatsApp destination.
      const contact = await anonymous.get(apiOrigin + publicPath + '/whatsapp', { maxRedirects: 0 });
      expect(contact.status()).toBe(302);
      expect(new URL(contact.headers().location).hostname).toBe('wa.me');
    });

    let leadId;

    await test.step('Send a quote request from an anonymous browser and replay it idempotently', async () => {
      await page.getByRole('button', { name: 'Solicitar orçamento', exact: true }).click();

      const dialog = page.getByRole('dialog', { name: 'Solicitar orçamento' });

      await dialog.getByLabel('Nome *', { exact: true }).fill(visitorName);
      await dialog.getByLabel('Telefone *', { exact: true }).fill('34999999999');
      await dialog.getByLabel('Serviço', { exact: true }).click();
      await page.getByRole('option', { name: serviceName, exact: true }).click();
      await dialog.getByLabel('O que você precisa? *', { exact: true }).fill(message);

      const response = apiResponse(page, 'POST', publicPath + '/leads');
      await dialog.getByRole('button', { name: 'Enviar solicitação', exact: true }).click();

      const result = await response;
      expect(result.status()).toBe(201);
      const { data } = await result.json();
      leadId = data.id;
      expect(leadId).toMatch(/^[0-9a-f-]{36}$/);
      await expect(dialog.getByRole('heading', { name: 'Solicitação enviada' })).toBeVisible();

      const payload = result.request().postDataJSON();
      expect(payload.requestKey).toMatch(/^[0-9a-f-]{36}$/);
      const retry = await anonymous.post(apiOrigin + publicPath + '/leads', {
        data: payload,
        headers: { Origin: appOrigin },
      });
      expect(retry.status()).toBe(201);
      expect((await retry.json()).data.id).toBe(leadId);

      const list = await ownerClient.get(organizationRoot + '/leads', { headers });
      expect(list.status()).toBe(200);
      expect((await list.json()).data.items).toMatchObject([
        { id: leadId, name: visitorName, message, requestedServiceName: serviceName, status: 'NEW' },
      ]);
      expect((await anonymous.get(organizationRoot + '/leads/' + leadId)).status()).toBe(401);

      await dialog.getByRole('button', { name: 'Concluir', exact: true }).click();
      await expect(dialog).toHaveCount(0);
    });

    await test.step('See the persisted opportunity as the business owner and unpublish the profile', async () => {
      await page.goto('/login');
      await page.getByLabel('E-mail', { exact: true }).fill(email);
      await page.getByLabel('Senha', { exact: true }).fill(password);
      await page.getByRole('button', { name: 'Entrar', exact: true }).click();
      await expect(page).toHaveURL(/\/dashboard$/);

      await page.goto('/leads');
      await expect(page.getByRole('main').getByRole('link', { name: visitorName, exact: true })).toHaveAttribute(
        'href',
        '/leads/' + leadId,
      );

      const unpublished = await ownerClient.patch(profilePath, {
        headers,
        data: {
          slug,
          headline: null,
          description: null,
          whatsappPhone: '34999991234',
          whatsappEnabled: true,
          published: false,
          serviceIds: [],
        },
      });
      expect(unpublished.status()).toBe(200);
      expect((await anonymous.get(apiOrigin + publicPath)).status()).toBe(404);
      const removed = await anonymous.get(
        apiOrigin + '/api/public/professionals?search=' + encodeURIComponent(businessName),
      );
      expect(removed.status()).toBe(200);
      expect((await removed.json()).data.items).toEqual([]);
    });
  } finally {
    await ownerClient.dispose();
    await anonymous.dispose();
  }
});

import { expect, success, test } from '../../support/api.fixture.mjs';
import {
  customerId,
  installAuthenticatedApp,
  organizationId,
  organizationRoute,
} from '../../support/authenticatedApp.fixture.mjs';
import { pageResult, workOrderId } from '../../support/operationalRecords.fixture.mjs';
import { membersRoute, ownerMember } from '../../support/settings.fixture.mjs';

const route = organizationRoute(organizationId, 'work-orders/schedule');

test('keeps scheduled visits readable in the daily and monthly layouts', async ({ page, api }) => {
  await installAuthenticatedApp(page, api);
  const scheduledStartAt = await page.evaluate(() => {
    const now = new Date();

    return new Date(now.getFullYear(), now.getMonth(), 15, 10).toISOString();
  });
  const scheduledEndAt = new Date(Date.parse(scheduledStartAt) + 60 * 60 * 1000).toISOString();
  const title = 'Fixture scheduled visit';
  const item = {
    id: workOrderId,
    customerId,
    customerName: 'Fixture customer',
    title,
    serviceAddress: 'Fixture service address',
    assignedToId: ownerMember.userId,
    assignedToName: ownerMember.user.name,
    status: 'SCHEDULED',
    scheduledStartAt,
    scheduledEndAt,
    startedAt: null,
    version: 1,
    late: false,
  };

  api.respond('GET', membersRoute, () => success(pageResult([ownerMember])));
  let unavailable = true;
  api.respond('GET', route, ({ query }) =>
    unavailable
      ? { status: 503, json: { success: false } }
      : success({
          items: [item],
          page: 1,
          hasMore: false,
          generatedAt: scheduledStartAt,
          from: query.from,
          to: query.to,
        }),
  );

  await page.goto('/schedule');

  const main = page.getByRole('main');
  const summary = main.getByRole('region', { name: 'Resumo da agenda' });
  const monthly = main.getByRole('region', { name: 'Agenda mensal' });
  const daily = main.getByRole('region', { name: 'Agenda por dia' });

  await expect(main.getByRole('alert')).toContainText('A agenda está sendo atualizada.');
  await expect(main.getByRole('button', { name: 'Atualizar agenda', exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Tentar novamente', exact: true })).toHaveCount(1);

  unavailable = false;
  await main.getByRole('button', { name: 'Tentar novamente', exact: true }).click();
  await expect(summary.getByText('Agendados', { exact: true })).toBeVisible();
  await expect(main.getByRole('button', { name: 'Atualizar agenda', exact: true })).toBeEnabled();
  await expect(main.getByRole('button', { name: 'Tentar novamente', exact: true })).toHaveCount(0);

  if ((page.viewportSize()?.width ?? 0) >= 1280) {
    await expect(monthly.getByRole('link', { name: new RegExp(title) })).toHaveAttribute(
      'href',
      '/work-orders/' + workOrderId,
    );
    await expect(daily).toHaveCount(0);

    await page.setViewportSize({ width: 1100, height: 800 });
  }

  await expect(daily.getByRole('link', { name: new RegExp(title) })).toHaveAttribute(
    'href',
    '/work-orders/' + workOrderId,
  );
  await expect(daily.getByText('Fixture service address', { exact: true })).toBeVisible();
  await expect(monthly).toHaveCount(0);
});

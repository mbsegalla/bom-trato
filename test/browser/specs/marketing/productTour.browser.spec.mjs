import { expect, test } from '../../support/api.fixture.mjs';

const screens = [
  ['Visão geral', 'Visão geral'],
  ['Automações', 'Piloto Automático'],
  ['Oportunidades', 'Oportunidades'],
  ['Clientes', 'Clientes'],
  ['Catálogo de serviços', 'Catálogo de serviços'],
  ['Orçamentos', 'Orçamentos'],
  ['Ordens de serviço', 'Ordens de serviço'],
  ['Agendamentos', 'Agendamentos'],
  ['Recebíveis', 'Recebíveis'],
];

test('keeps the product tour stable while every area is explored', async ({ page }) => {
  await page.goto('/');
  const tour = page.locator('#product-tour');
  const tabs = tour.getByRole('tablist', { name: 'Áreas do Bom Trato' });
  const panel = tour.getByRole('tabpanel');
  const screen = panel.getByRole('region', { name: 'Tela da demonstração' });

  await expect(tabs.getByRole('tab')).toHaveCount(screens.length);
  await expect(screen.getByRole('heading', { name: 'Visão geral', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const initialHeight = await panel.evaluate((element) => element.getBoundingClientRect().height);

  for (const [label, title] of screens) {
    const tab = tabs.getByRole('tab', { name: label, exact: true });
    await tab.click();

    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.getByRole('tab', { selected: true })).toHaveCount(1);
    await expect(panel).toHaveAccessibleName(label);
    await expect(screen.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(screen.getByRole('heading', { level: 3 })).toHaveCount(1);

    await expect
      .poll(async () =>
        Math.abs((await panel.evaluate((element) => element.getBoundingClientRect().height)) - initialHeight),
      )
      .toBeLessThanOrEqual(1);

    expect(await screen.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);

    const clippedLists = await screen
      .locator('[aria-hidden="false"]')
      .evaluate(
        (element) =>
          Array.from(element.querySelectorAll('.overflow-hidden')).filter(
            (list) => list.scrollWidth > list.clientWidth + 1,
          ).length,
      );
    expect(clippedLists).toBe(0);
  }

  await expect(panel.getByRole('link', { name: 'Conhecer os planos' })).toHaveAttribute('href', '#pricing');
  expect(await tour.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
});

test('synchronizes the demo sidebar and keyboard navigation without scrolling the page', async ({ page }) => {
  await page.goto('/');
  const tour = page.locator('#product-tour');
  const tabs = tour.getByRole('tablist', { name: 'Áreas do Bom Trato' });
  const first = tabs.getByRole('tab', { name: 'Visão geral', exact: true });
  const last = tabs.getByRole('tab', { name: 'Recebíveis', exact: true });
  const menu = tour.getByRole('navigation', { name: 'Menu da demonstração' });
  const screen = tour.getByRole('region', { name: 'Tela da demonstração' });

  if (await menu.isVisible()) {
    const sidebarQuotes = menu.getByRole('button', { name: 'Orçamentos', exact: true });
    await sidebarQuotes.click();
    await expect(sidebarQuotes).toHaveAttribute('aria-pressed', 'true');
    await expect(tabs.getByRole('tab', { name: 'Orçamentos', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(screen.getByRole('heading', { name: 'Orçamentos', exact: true })).toBeVisible();
  }

  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await first.click();
  const scrollY = await page.evaluate(() => window.scrollY);

  await first.press('End');
  await expect(last).toBeFocused();
  await expect(last).toHaveAttribute('aria-selected', 'true');
  await expect(screen.getByRole('heading', { name: 'Recebíveis', exact: true })).toBeVisible();

  const overflowing = await tabs.evaluate((element) => element.scrollWidth > element.clientWidth + 1);

  if ((page.viewportSize()?.width ?? 0) < 640) {
    expect(overflowing).toBe(true);
  }

  if (overflowing) {
    await expect.poll(() => tabs.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  }

  expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollY)).toBeLessThanOrEqual(1);

  await last.press('ArrowRight');
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute('aria-selected', 'true');

  if (overflowing) {
    await expect.poll(() => tabs.evaluate((element) => element.scrollLeft)).toBeLessThanOrEqual(1);
  }

  if (await menu.isVisible()) {
    await expect(menu.getByRole('button', { name: 'Visão geral', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(menu.getByRole('button', { name: 'Recebíveis', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  }
});

test('disables decorative screen transitions when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const tour = page.locator('#product-tour');
  await tour.getByRole('tab', { name: 'Recebíveis', exact: true }).click();
  const screen = tour.getByRole('region', { name: 'Tela da demonstração' });
  const heading = screen.getByRole('heading', { name: 'Recebíveis', exact: true });

  await expect(heading).toBeVisible();
  const duration = await heading.evaluate(
    (element) => getComputedStyle(element.closest('[aria-hidden="false"]')).animationName,
  );
  expect(duration).toBe('none');
});

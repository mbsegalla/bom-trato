import { expect, test } from '../../support/api.fixture.mjs';

const segments = [
  ['eletricistas', 'Sistema de gestão para eletricistas'],
  ['encanadores', 'Sistema de gestão para encanadores'],
  ['tecnicos-de-manutencao', 'Sistema de gestão para técnicos de manutenção'],
  ['limpeza-e-conservacao', 'Sistema de gestão para empresas de limpeza'],
];

test('links the solutions directory to every segment', async ({ page }) => {
  await page.goto('/solucoes');

  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
  for (const [slug, title] of segments) {
    await expect(main.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', '/solucoes/' + slug);
  }

  await main.getByRole('link', { name: segments[0][1], exact: true }).click();
  await expect(page).toHaveURL(/\/solucoes\/eletricistas$/);
  await expect(main.getByRole('heading', { level: 1, name: segments[0][1] })).toBeVisible();
});

for (const [slug, title] of segments) {
  test('renders unique metadata, navigation and trial offer for ' + slug, async ({ page }) => {
    await page.goto('/solucoes/' + slug);

    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page).toHaveTitle(title + ' | Bom Trato');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp('/solucoes/' + slug + '$'));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(main.getByRole('link', { name: 'Começar meus 14 dias grátis', exact: true }).first()).toHaveAttribute(
      'href',
      '/register',
    );
    await expect(main.getByRole('link', { name: 'Comparar planos e recursos', exact: true })).toHaveAttribute(
      'href',
      '/#pricing',
    );

    const question = main.locator('details').first();
    await question.locator('summary').click();
    await expect(question).toHaveAttribute('open', '');
    await expect(question.locator('p')).toBeVisible();

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBeLessThanOrEqual(1);
  });
}

test('omits preview sitemap URLs and rejects unknown commercial routes', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).not.toContain('Sitemap:');

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).not.toContain('<loc>');

  const unknown = await request.get('/solucoes/segmento-inexistente');
  expect(unknown.status()).toBe(404);
});

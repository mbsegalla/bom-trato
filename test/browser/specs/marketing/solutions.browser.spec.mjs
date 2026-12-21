import { expect, test } from '../../support/api.fixture.mjs';

const segments = [
  ['eletricistas', 'Sistema de gestão para eletricistas'],
  ['encanadores', 'Sistema de gestão para encanadores'],
  ['tecnicos-de-manutencao', 'Sistema de gestão para técnicos de manutenção'],
  ['limpeza-e-conservacao', 'Sistema de gestão para empresas de limpeza'],
  ['fotografos', 'Sistema de gestão para fotógrafos'],
  ['personal-trainers', 'Sistema de gestão para personal trainers'],
  ['beleza-e-cuidados-pessoais', 'Sistema de gestão para profissionais de beleza'],
  ['consultores', 'Sistema de gestão para consultores'],
  ['professores-particulares', 'Sistema de gestão para professores particulares'],
  ['nutricionistas', 'Gestão administrativa para nutricionistas'],
];

const categories = [
  ['servicos-tecnicos', 'Serviços técnicos e manutenção'],
  ['servicos-residenciais', 'Serviços residenciais e conservação'],
  ['fotografia-e-criatividade', 'Fotografia e serviços criativos'],
  ['esporte-e-bem-estar', 'Esporte e bem-estar'],
  ['beleza-e-cuidados', 'Beleza e cuidados pessoais'],
  ['consultoria-e-educacao', 'Consultoria e educação'],
  ['saude-administrativa', 'Saúde e gestão administrativa'],
  ['outros-servicos', 'Outros prestadores de serviços'],
];

test('introduces multiple service areas on the home page and links to their examples', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#solucoes');

  await expect(section.getByRole('heading', { name: 'Diferentes profissões. Uma gestão mais simples.' })).toBeVisible();
  await expect(section.getByText(/Esses são exemplos, não requisitos/)).toBeVisible();

  for (const [id, label] of categories) {
    await expect(section.getByRole('heading', { name: label, exact: true })).toBeVisible();
    await expect(section.getByRole('link', { name: 'Conhecer soluções para ' + label, exact: true })).toHaveAttribute(
      'href',
      '/solucoes#area-' + id,
    );
  }

  await section.getByRole('link', { name: 'Conhecer soluções para Esporte e bem-estar', exact: true }).click();
  await expect(page).toHaveURL(/\/solucoes#area-esporte-e-bem-estar$/);
  await expect(page.locator('#area-esporte-e-bem-estar').getByRole('link', { name: 'Sistema de gestão para personal trainers', exact: true })).toBeVisible();
});

test('links the solutions directory to every segment', async ({ page }) => {
  await page.goto('/solucoes');

  const main = page.getByRole('main');

  await expect(
    main.getByRole('heading', { level: 1, name: 'Seu trabalho é único. Sua gestão pode ser simples.' }),
  ).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Não encontrou sua profissão?' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Conhecer as funcionalidades', exact: true })).toHaveAttribute(
    'href',
    '/#features',
  );
  await expect(main.getByRole('link', { name: 'Começar meus 14 dias grátis', exact: true }).first()).toHaveAttribute(
    'href',
    '/register',
  );
  for (const [id, label] of categories) {
    await expect(main.locator('#area-' + id).getByRole('heading', { name: label, exact: true })).toBeVisible();
  }
  for (const [slug, title] of segments) {
    await expect(main.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', '/solucoes/' + slug);
  }

  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(1);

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

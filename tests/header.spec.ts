import { expect, test } from '@playwright/test';

test('category links keep a shareable catalogue filter', async ({ page }) => {
  await page.route('**/api/catalog/category/', route => route.fulfill({ json: {
    results: [{ id: 11, name: 'Фермерські овочі', sub_categories: [{ id: 12, name: 'Томати', sub_categories: [] }] }],
  } }));
  await page.route('**/api/catalog/adverts/**', route => route.fulfill({ json: [] }));
  await page.goto('/about-us');
  await page.getByRole('button', { name: 'Каталог', exact: true }).click();
  await page.locator('summary').filter({ hasText: 'Фермерські овочі' }).last().click();
  await page.getByRole('link', { name: 'Томати', exact: true }).click();
  await expect(page).toHaveURL(/\/catalogue\?category=12$/);
});

test('mobile search carries the district and query to the catalogue', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/catalog/category/', route => route.fulfill({ json: [] }));
  await page.route('**/api/catalog/adverts/**', route => route.fulfill({ json: [] }));
  await page.goto('/about-us');
  await page.getByRole('button', { name: 'Пошук товарів' }).click();
  const search = page.getByRole('search');
  await search.getByRole('button', { name: 'Фільтри пошуку' }).click();
  await search.getByLabel('Район').selectOption({ label: 'Галицький' });
  await search.getByRole('searchbox').fill('томати');
  await search.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(url => url.pathname === '/catalogue' && url.searchParams.get('area') === 'Галицький' && url.searchParams.get('q') === 'томати');
  await expect(page.getByRole('search')).toHaveCount(0);
});

test('marketplace, auth and missing routes each render one site shell', async ({ page }) => {
  for (const [path, status] of [
    ['/about-us', 200],
    ['/signin', 200],
    ['/unavailable-marketplace-route', 404],
    ['/product-card/not-a-number', 404],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    if (status === 404) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(/404.*не знайдено/);
      await expect(page.getByRole('link', { name: 'На головну', exact: true })).toHaveAttribute('href', '/');
    }
  }
});

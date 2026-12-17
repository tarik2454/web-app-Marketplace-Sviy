import { expect, test } from '@playwright/test';

for (const width of [375, 768, 1440]) {
  test(`catalogue shows nested categories and preserves the filter at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/api/catalog/category/', (route) =>
      route.fulfill({
        json: {
          results: [
            {
              id: 11,
              name: 'Фермерські овочі',
              sub_categories: [
                {
                  id: 12,
                  name: 'Сезонні',
                  sub_categories: [
                    { id: 13, name: 'Томати', sub_categories: [] },
                  ],
                },
              ],
            },
          ],
        },
      })
    );
    await page.route('**/api/catalog/adverts/**', (route) =>
      route.fulfill({ json: [] })
    );
    await page.goto('/about-us');
    if (width === 375)
      await page.getByRole('button', { name: 'Відкрити меню' }).click();
    await page.getByRole('button', { name: 'Каталог', exact: true }).click();
    const menu = page.getByRole('navigation', { name: 'Каталог товарів' });
    const lists = menu.getByRole('list');
    await expect(lists).toHaveCount(1);

    if (width === 375) {
      await menu
        .getByRole('button', { name: 'Фермерські овочі', exact: true })
        .click();
      await menu.getByRole('button', { name: 'Сезонні', exact: true }).click();
      await expect(lists).toHaveCount(1);
    } else {
      await menu
        .getByRole('link', { name: 'Фермерські овочі', exact: true })
        .hover();
      await menu.getByRole('link', { name: 'Сезонні', exact: true }).hover();
      await expect(lists).toHaveCount(width === 768 ? 2 : 3);
      const positions = await lists.evaluateAll((nodes) =>
        nodes.map((node) => {
          const { x, y, width } = node.getBoundingClientRect();
          return { x, y, width };
        })
      );
      expect(new Set(positions.map((box) => box.y)).size).toBe(1);
      expect(positions.every((box) => box.width === 302)).toBe(true);
      expect(Math.abs(positions[1].x - positions[0].x)).toBe(310);
    }

    await menu.getByRole('link', { name: 'Томати', exact: true }).click();
    await expect(page).toHaveURL(/\/catalogue\?category=13$/);
    await expect(menu).toHaveCount(0);
  });
}

test('mobile search carries the district and query to the catalogue', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/catalog/category/', (route) =>
    route.fulfill({ json: [] })
  );
  await page.route('**/api/catalog/adverts/**', (route) =>
    route.fulfill({ json: [] })
  );
  await page.goto('/about-us');
  await page.getByRole('button', { name: 'Пошук товарів' }).click();
  const search = page.getByRole('search');
  await search.getByRole('button', { name: 'Фільтри пошуку' }).click();
  await search.getByLabel('Район').selectOption({ label: 'Галицький' });
  await search.getByRole('searchbox').fill('томати');
  await search.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/catalogue' &&
      url.searchParams.get('area') === 'Галицький' &&
      url.searchParams.get('q') === 'томати'
  );
  await expect(page.getByRole('search')).toHaveCount(0);
});

test('marketplace, auth and missing routes each render one site shell', async ({
  page,
}) => {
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
      await expect(
        page.getByRole('heading', { level: 1 })
      ).toHaveAccessibleName(/404.*не знайдено/);
      await expect(
        page.getByRole('link', { name: 'На головну', exact: true })
      ).toHaveAttribute('href', '/');
    }
  }
});

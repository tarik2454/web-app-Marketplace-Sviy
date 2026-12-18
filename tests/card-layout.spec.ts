import { expect, test } from '@playwright/test';

const products = [
  {
    id: 901,
    name: 'Коротка назва',
    descr: '',
    price: '12',
    unit: 'pcs',
    availability: 'available',
    location: 'Київ',
    owner: 9,
    images: [],
  },
  {
    id: 902,
    name: 'Назва з більшою кількістю слів для перевірки переносу',
    descr:
      'Довший опис товару з кількома рядками тексту для перевірки однакової висоти кнопок у картках одного ряду.',
    price: '24',
    unit: 'pcs',
    availability: 'available',
    location: 'Львівський район',
    owner: 9,
    images: [],
  },
  {
    id: 903,
    name: 'Ще один товар',
    descr: 'Короткий опис.',
    price: '36',
    unit: 'pcs',
    availability: 'available',
    location: 'Одеса',
    owner: 9,
    images: [],
  },
];

test('catalogue reserves card space while results load', async ({ page }) => {
  const pending = Promise.withResolvers<void>();
  await page.setViewportSize({ width: 375, height: 900 });
  await page.route('**/api/catalog/category/', (route) =>
    route.fulfill({ json: { results: [] } })
  );
  await page.route('**/api/catalog/adverts/**', async (route) => {
    await pending.promise;
    await route.fulfill({ json: products });
  });

  const loading = page
    .getByRole('status')
    .filter({ hasText: 'Завантажуємо оголошення…' });
  try {
    await page.goto('/catalogue');
    await expect(loading.locator('li').first()).toBeVisible();
    await expect(loading.getByText('Завантажуємо оголошення…')).toHaveClass(
      'sr-only'
    );
  } finally {
    pending.resolve();
  }

  await expect(page.getByTestId('product-card-901')).toBeVisible();
  await expect(loading).toHaveCount(0);
});

test('catalogue cards retain the original cart button size and corner link', async ({
  page,
}) => {
  await page.route('**/api/catalog/category/', (route) =>
    route.fulfill({ json: { results: [] } })
  );
  await page.route('**/api/catalog/adverts/**', (route) =>
    route.fulfill({
      json: {
        count: products.length,
        next: null,
        previous: null,
        results: products,
      },
    })
  );

  for (const [index, width] of [375, 768, 1440].entries()) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/catalogue');

    const cards = page.locator('article[data-testid^="product-card-"]');
    await expect(cards).toHaveCount(products.length);
    await expect(cards.first()).toBeVisible();

    await page.mouse.move(0, 0);
    for (const card of await cards.all()) {
      const action = card.getByRole('button', { name: / в кошик$/ });
      const link = card.getByTestId('product-details-arrow');
      const [cardBox, buttonBox, linkBox] = await Promise.all([
        card.boundingBox(),
        action.boundingBox(),
        link.boundingBox(),
      ]);
      if (!cardBox || !buttonBox || !linkBox)
        throw new Error('Card actions must be visible');

      expect(buttonBox.width).toBeCloseTo(width === 1440 ? 186 : 214, 0);
      expect(buttonBox.height).toBeCloseTo(50, 0);
      expect(buttonBox.x - cardBox.x).toBeCloseTo(18, 0);
      expect(
        cardBox.y + cardBox.height - buttonBox.y - buttonBox.height
      ).toBeCloseTo(18, 0);
      expect(linkBox.width).toBeCloseTo(52, 0);
      expect(
        cardBox.y + cardBox.height - linkBox.y - linkBox.height
      ).toBeCloseTo(16, 0);
      expect(buttonBox.x + buttonBox.width).toBeLessThan(linkBox.x);
    }

    const first = cards.first();
    const action = first.getByRole('button', { name: / в кошик$/ });
    await action.click();
    await expect(action.locator('[aria-live]')).toHaveText(String(index + 1));
    expect((await action.boundingBox())?.width).toBeCloseTo(
      width === 1440 ? 186 : 214,
      0
    );
    await expect(
      first.getByRole('link', { name: products[0].name, exact: true })
    ).toHaveAttribute('href', '/product-card/901');
  }
});

test('hovering over a home card keeps the grid and the next section in place', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route('**/api/catalog/adverts/**', (route) =>
    route.fulfill({ json: { count: products.length + 1, results: products } })
  );
  await page.goto('/');

  const grid = page.getByTestId('novelties-grid');
  const card = grid.getByTestId('product-card-902');
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.mouse.move(0, 0);

  const measureLayout = (frames: number) =>
    grid.evaluate(async (element, frames) => {
      const nextSection = element.closest('section')?.nextElementSibling;
      if (!nextSection) throw new Error('Expected a section below the grid');

      const elements = [
        element,
        ...element.querySelectorAll('article'),
        nextSection,
      ];
      const measurements = [];
      for (let frame = 0; frame < frames; frame++) {
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve())
        );
        measurements.push(
          elements.map((item) => {
            const { x, y, width, height } = item.getBoundingClientRect();
            return [x + window.scrollX, y + window.scrollY, width, height];
          })
        );
      }
      return measurements;
    }, frames);

  const [beforeHover] = await measureLayout(1);
  await card.hover();
  const whileHovering = await measureLayout(12);
  await page.mouse.move(0, 0);
  const afterHover = await measureLayout(12);

  for (const measurement of [...whileHovering, ...afterHover]) {
    expect(measurement).toEqual(beforeHover);
  }
});

test('home novelties reveal four items per step on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  const listings = Array.from({ length: 10 }, (_, index) => ({
    ...products[0],
    id: 920 + index,
  }));
  await page.route('**/api/catalog/adverts/**', (route) => {
    const pageNumber = Number(
      new URL(route.request().url()).searchParams.get('page') ?? '1'
    );
    return route.fulfill({
      json: {
        count: listings.length,
        next: pageNumber === 1 ? '?page=2' : null,
        results: pageNumber === 1 ? listings.slice(0, 8) : listings.slice(8),
      },
    });
  });
  await page.goto('/');
  const grid = page.getByTestId('novelties-grid');
  const showMore = page.getByRole('button', { name: 'Показати ще' });
  await expect(grid.getByRole('article')).toHaveCount(4);
  await showMore.click();
  await expect(grid.getByRole('article')).toHaveCount(8);
  await showMore.click();
  await expect(grid.getByRole('article')).toHaveCount(10);
  await expect(showMore).toHaveCount(0);
});
